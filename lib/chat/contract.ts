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

export const savedHistory = z.array(message).max(20).refine((turns) =>
  turns.length % 2 === 0 && turns.every((turn, i) => turn.role === (i % 2 ? "assistant" : "user")),
);

export function suggestions(history: Turn[]) {
  const questions = history.filter((turn) => turn.role === "user").map((turn) => turn.content);
  const last = questions.at(-1) ?? "";
  const related = /tidal|client|website/i.test(last)
    ? ["Which sites did Devin build through Tidal Sites?", "What did he build for Olokun?"]
    : /project|ai\b|clara|portfolio/i.test(last)
      ? ["What does Clara do?", "How does this portfolio work?"]
      : /career|navy|work|experience/i.test(last)
        ? ["How did Devin get into programming?", "What did he work on in maritime software?"]
        : [];
  return [...related, "Summarize Devin’s career", "How did Tidal Sites start?", "What projects has Devin built?", "What does Devin do for fun?", "How can I contact Devin?"]
    .filter((question) => !questions.includes(question)).slice(0, 3);
}
