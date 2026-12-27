import { z } from "zod";

const message = z.discriminatedUnion("role", [
  z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(512) }),
  z.object({ role: z.literal("assistant"), content: z.string().trim().min(1).max(2048) }),
]);

export type Turn = z.infer<typeof message>;
export const chatInput = z.strictObject({
  messages: z.array(message).min(1).max(19).refine((turns) =>
    turns.length % 2 === 1 && turns.every((turn, i) => turn.role === (i % 2 ? "assistant" : "user")),
  ),
});

export function localRequest(headers: Headers, mode: string) {
  const host = headers.get("host");
  return mode === "development" && !!host &&
    /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) &&
    headers.get("origin") === `http://${host}` &&
    headers.get("content-type")?.split(";")[0] === "application/json";
}

export const answer = z.string().trim().min(1).max(2048);
export function ollamaAnswer(data: unknown) {
  const { message } = z.object({ message: z.object({ content: z.string() }) }).parse(data);
  return z.object({ answer }).parse(JSON.parse(message.content)).answer;
}
