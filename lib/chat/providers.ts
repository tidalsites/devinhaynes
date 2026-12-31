import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { ollamaText, readEvents } from "./stream";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { site } from "@/content/site";
import { buildInstructions } from "./context";
import type { Turn } from "./contract";

const instructions = buildInstructions(site);

export async function* ollama(messages: Turn[], signal: AbortSignal) {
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
      stream: true,
      think: false,
      format: { type: "object", properties: { answer: { type: "string" } }, required: ["answer"] },
      options: { num_predict: 384, num_ctx: 8192, temperature: 0.2 },
    }),
  });
  if (!response.ok) throw new Error("Ollama unavailable");
  if (!response.body) throw new Error("No Ollama stream");
  yield* ollamaText(readEvents(response.body));
}

// One isolated app-server process per request. No resume, tools or approvals.
export async function* codex(messages: Turn[], signal: AbortSignal) {
  const cwd = await mkdtemp(join(tmpdir(), "portfolio-chat-"));
  const child = spawn("codex", [
    "app-server", "--stdio", "--forced-login-method", "chatgpt",
    ...["shell_tool", "unified_exec", "plugins", "hooks", "multi_agent", "apps", "memories"]
      .flatMap((feature) => ["--disable", feature]),
    "-c", 'web_search="disabled"', "-c", "mcp_servers={}",
  ], {
    cwd, stdio: ["pipe", "pipe", "ignore"],
    env: { NODE_ENV: "development", HOME: process.env.HOME, PATH: process.env.PATH, TMPDIR: cwd },
  });
  const lines = createInterface({ input: child.stdout });
  const stop = () => { child.kill(); lines.close(); };
  child.on("error", stop);
  child.stdin.on("error", stop);
  signal.addEventListener("abort", stop, { once: true });
  const send = (method: string, id?: number, params?: object) =>
    child.stdin.write(JSON.stringify({ method, id, params }) + "\n");
  try {
    signal.throwIfAborted();
    send("initialize", 1, { clientInfo: { name: "portfolio", version: "1.0.0" } });
    let answerId: string | undefined;
    for await (const line of lines) {
      const { id, method, params, result, error } = JSON.parse(line);
      if (error || (method && id != null)) throw new Error("Unexpected Codex request");
      if (id === 1) {
        send("initialized");
        send("mcpServerStatus/list", 2, {});
      } else if (id === 2) {
        if (result.data.length) throw new Error("Connected tools not allowed");
        send("thread/start", 3, {
          cwd, ephemeral: true, sandbox: "read-only", approvalPolicy: "never",
          baseInstructions: instructions, config: { mcp_servers: {}, web_search: "disabled" },
        });
      } else if (id === 3) {
        send("turn/start", 4, {
          threadId: result.thread.id,
          input: [{ type: "text", text_elements: [], text: `Answer the last visitor question. Transcript:\n${JSON.stringify(messages)}` }],
        });
      } else if (method === "item/started" && params.item.type === "agentMessage") {
        answerId = params.item.phase === "final_answer" || params.item.phase == null ? params.item.id : undefined;
      } else if (method === "item/agentMessage/delta" && answerId && params.itemId === answerId) {
        yield params.delta as string;
      } else if (method === "turn/completed") {
        if (params.turn.status !== "completed") throw new Error("Codex turn failed");
        return;
      }
    }
    throw new Error("Codex disconnected");
  } finally {
    signal.removeEventListener("abort", stop);
    stop();
    await rm(cwd, { recursive: true, force: true });
  }
}
