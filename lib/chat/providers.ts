import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { site } from "@/content/site";
import { buildInstructions } from "./context";
import { answer, ollamaAnswer, type Turn } from "./contract";

const instructions = buildInstructions(site);

export async function ollama(messages: Turn[], signal: AbortSignal) {
  const response = await fetch("http://127.0.0.1:11434/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    cache: "no-store",
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL || "qwen3:4b",
      messages: [
        { role: "system", content: instructions + '\nReturn JSON with one field, "answer".' },
        ...messages,
      ],
      stream: false,
      think: false,
      format: { type: "object", properties: { answer: { type: "string" } }, required: ["answer"] },
      options: { num_predict: 384, num_ctx: 8192, temperature: 0.2 },
    }),
  });
  if (!response.ok) throw new Error("Ollama unavailable");
  return ollamaAnswer(await response.json());
}

// Local developer testing only. Never run the CLI in the project or forward app secrets.
export async function codex(messages: Turn[], signal: AbortSignal) {
  const cwd = await mkdtemp(join(tmpdir(), "portfolio-chat-"));
  try {
    const args = [
      "exec", "--ephemeral", "--ignore-user-config", "--ignore-rules",
      "--skip-git-repo-check", "--sandbox", "read-only",
      "--disable", "shell_tool", "--disable", "unified_exec",
      "--disable", "plugins", "--disable", "hooks", "--disable", "multi_agent",
      "-c", 'web_search="disabled"', "-c", 'forced_login_method="chatgpt"', "-",
    ];
    const output = await new Promise<string>((resolve, reject) => {
      const child = execFile("codex", args, {
        cwd, signal, timeout: 90000, maxBuffer: 256 * 1024,
        env: { NODE_ENV: "development", HOME: process.env.HOME, PATH: process.env.PATH, TMPDIR: cwd },
      }, (error, stdout) => error ? reject(error) : resolve(stdout));
      child.stdin?.on("error", reject);
      child.stdin?.end(`${instructions}\nReply to the last user message in plain text. Transcript:\n${JSON.stringify(messages)}`);
    });
    return answer.parse(output);
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}
