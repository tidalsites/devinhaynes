import { z } from "zod";

export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<unknown> {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        buffer += decoder.decode();
        break;
      }
      const lines = (buffer + decoder.decode(value, { stream: true })).split("\n");
      buffer = lines.pop() ?? "";
      if (buffer.length > 65536) throw new Error("Oversized event");
      for (const line of lines) if (line.trim()) yield JSON.parse(line);
    }
    if (buffer.trim()) yield JSON.parse(buffer);
  } finally {
    await reader.cancel().catch(() => {});
  }
}

const ollamaEvent = z.object({
  message: z.object({ content: z.string() }),
  done: z.boolean(),
  done_reason: z.string().optional(),
});

// Only expose the answer field, never the provider's thinking or raw envelope.
export async function* ollamaText(events: AsyncIterable<unknown> | Iterable<unknown>) {
  let json = "";
  let sent = "";
  for await (const event of events) {
    const { message, done, done_reason } = ollamaEvent.parse(event);
    json += message.content;
    if (json.length > 16384 || done_reason === "length") throw new Error("Incomplete answer");
    if (done) {
      const { answer } = z.object({ answer: z.string() }).parse(JSON.parse(json));
      if (!answer.startsWith(sent)) throw new Error("Inconsistent answer");
      if (answer.length > sent.length) yield answer.slice(sent.length);
      return;
    }
    // Decode the longest complete JSON string prefix, leaving partial escapes buffered.
    const match = /^\s*\{\s*"answer"\s*:\s*"((?:[^"\\]|\\(?:u[\da-fA-F]{4}|["\\/bfnrt]))*)/.exec(json);
    if (!match) continue;
    const text: string = JSON.parse(`"${match[1]}"`);
    if (text.length > sent.length && !/[\uD800-\uDBFF]$/.test(text)) {
      yield text.slice(sent.length);
      sent = text;
    }
  }
  throw new Error("Missing completion");
}

const frame = z.union([
  z.object({ delta: z.string() }), z.object({ done: z.literal(true) }), z.object({ error: z.string() }),
]);

export async function readReply(body: ReadableStream<Uint8Array>, update: (text: string) => void) {
  let text = "";
  for await (const event of readEvents(body)) {
    const item = frame.parse(event);
    if ("error" in item) throw new Error(item.error);
    if ("done" in item) {
      if (!text.trim()) break;
      return text.trim();
    }
    text += item.delta;
    if (text.length > 2048) throw new Error("Reply too long");
    update(text);
  }
  throw new Error("Reply interrupted. Please retry.");
}
