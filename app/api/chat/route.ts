import { chatInput, localRequest } from "@/lib/chat/contract";
import { codex, ollama } from "@/lib/chat/providers";
import { rateLimit } from "@/lib/rate-limit";

function failure(status: number, message: string) {
  return Response.json({ message }, { status });
}

export async function POST(req: Request) {
  if (!localRequest(req.headers, process.env.NODE_ENV)) {
    return failure(403, "Chat is available only in local development.");
  }
  const provider = process.env.CHAT_PROVIDER ?? "ollama";
  if (provider !== "ollama" && provider !== "codex") {
    return failure(503, "Set CHAT_PROVIDER to ollama or codex.");
  }
  const length = Number(req.headers.get("content-length"));
  if (!length || length > 65536) return failure(413, "Invalid request size.");
  const input = chatInput.safeParse(await req.json().catch(() => null));
  if (!input.success) return failure(400, "Invalid conversation. Reset chat and try again.");
  if (!rateLimit("local-chat", { limit: 20, window: 60000 }).success) {
    return failure(429, "Too many messages. Try again in a minute.");
  }

  const signal = AbortSignal.any([req.signal, AbortSignal.timeout(90000)]);
  try {
    const generate = provider === "codex" ? codex : ollama;
    const content = await generate(input.data.messages, signal);
    return Response.json({ role: "assistant", content });
  } catch {
    if (signal.aborted) return failure(504, "Chat timed out or was cancelled.");
    return failure(502, provider === "codex"
      ? "Codex failed. Check the CLI version and codex login status."
      : "Ollama failed. Check that Ollama is running and OLLAMA_MODEL is installed.");
  }
}
