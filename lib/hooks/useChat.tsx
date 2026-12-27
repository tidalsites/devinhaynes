import { useState, useCallback, useRef, useEffect } from "react";
import type { Turn } from "@/lib/chat/contract";

export function useChat() {
  const [messages, setMessages] = useState<Turn[]>([]);
  const [status, setStatus] = useState<"ready" | "submitted">("ready");
  const [error, setError] = useState<Error>();
  const active = useRef<AbortController | null>(null);

  useEffect(() => () => active.current?.abort(), []);

  const sendMessage = useCallback(async ({ text }: { text: string }) => {
    if (active.current || !text.trim() || messages.length >= 20) return;
    const controller = new AbortController();
    active.current = controller;
    const pending: Turn[] = [...messages, { role: "user", content: text.trim() }];
    setMessages(pending);
    setStatus("submitted");
    setError(undefined);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: pending }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Chat unavailable.");
      if (!controller.signal.aborted) {
        setMessages([...pending, { role: "assistant", content: data.content }]);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setMessages(messages);
        setError(err instanceof Error ? err : new Error("Chat unavailable."));
      }
    } finally {
      if (active.current === controller) {
        active.current = null;
        setStatus("ready");
      }
    }
  }, [messages]);

  function resetChat() {
    active.current?.abort();
    active.current = null;
    setMessages([]);
    setStatus("ready");
    setError(undefined);
  }

  return { messages, sendMessage, status, error, resetChat };
}
