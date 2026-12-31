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
  if (req.headers.get("X-Chat-Provider") !== provider) {
    return failure(409, "Chat provider changed. Reload before sending.");
  }
  const length = Number(req.headers.get("content-length"));
  if (!length || length > 65536) return failure(413, "Invalid request size.");
  const input = chatInput.safeParse(await req.json().catch(() => null));
  if (!input.success) return failure(400, "Invalid conversation. Reset chat and try again.");
  if (!rateLimit("local-chat", { limit: 20, window: 60000 }).success) {
    return failure(429, "Too many messages. Try again in a minute.");
  }

  const cancel = new AbortController();
  const signal = AbortSignal.any([req.signal, cancel.signal, AbortSignal.timeout(90000)]);
  const generate = provider === "codex" ? codex : ollama;
  const started = performance.now();
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (data: object) => controller.enqueue(encoder.encode(JSON.stringify(data) + "\n"));
      let firstMs: number | undefined;
      let text = "";
      try {
        for await (const delta of generate(input.data.messages, signal)) {
          signal.throwIfAborted();
          if (!delta) continue;
          text += delta;
          if (text.length > 2048) throw new Error("Reply too long");
          firstMs ??= Math.round(performance.now() - started);
          send({ delta });
        }
        if (!text.trim()) throw new Error("Empty reply");
        send({ done: true, firstMs, totalMs: Math.round(performance.now() - started) });
      } catch {
        if (!cancel.signal.aborted && !req.signal.aborted) {
          send({ error: signal.aborted ? "Chat timed out. Please retry." : provider === "codex"
            ? "Codex failed. Check the CLI version, connected tools and codex login status."
            : "Ollama failed. Check that Ollama is running and OLLAMA_MODEL is installed." });
        }
      } finally {
        if (!cancel.signal.aborted) controller.close();
      }
    },
    cancel() { cancel.abort(); },
  });
  return new Response(stream, { headers: {
    "Content-Type": "application/x-ndjson; charset=utf-8",
    "Cache-Control": "no-store, no-transform",
    "X-Accel-Buffering": "no",
  } });
}
