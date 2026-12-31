import { useState, useCallback, useRef, useEffect } from "react";
import { savedHistory, type Turn } from "@/lib/chat/contract";
import { readReply } from "@/lib/chat/stream";

function store(storageKey: string, history: Turn[]) {
  try {
    if (history.length) sessionStorage.setItem(storageKey, JSON.stringify(history));
    else sessionStorage.removeItem(storageKey);
  } catch { /* Private browsing may disable storage. */ }
}

export function useChat(provider: string) {
  const storageKey = `portfolio.chat.v1.${provider}`;
  const [history, setHistory] = useState<Turn[]>([]);
  const [pending, setPending] = useState<Turn[]>([]);
  const [retryText, setRetryText] = useState("");
  const [error, setError] = useState<Error>();
  const retryingPrevious = useRef(false);
  const active = useRef<AbortController | null>(null);

  useEffect(() => {
    const restore = () => {
      try {
        const saved = sessionStorage.getItem(storageKey);
        if (saved) setHistory(savedHistory.parse(JSON.parse(saved)));
      } catch { store(storageKey, []); }
    };
    restore();
    return () => active.current?.abort();
  }, [storageKey]);

  const sendMessage = useCallback(async ({ text, retry = false }: { text: string; retry?: boolean }) => {
    if (active.current || !text.trim() || text.length > 512) return;
    const base = retry && (!retryText || retryingPrevious.current) ? history.slice(0, -2) : history;
    retryingPrevious.current = base !== history;
    if (base.length >= 20) return;
    const controller = new AbortController();
    active.current = controller;
    const question: Turn = { role: "user", content: text.trim() };
    setPending([question]);
    setHistory(base);
    setRetryText("");
    setError(undefined);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Chat-Provider": provider },
        body: JSON.stringify({ messages: [...base, question] }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error((await response.json()).message);
      if (!response.body) throw new Error("Missing reply stream.");
      const content = await readReply(response.body, (partial) => {
        if (active.current === controller) setPending([question, { role: "assistant", content: partial }]);
      });
      if (active.current !== controller || controller.signal.aborted) return;
      const complete: Turn[] = [...base, question, { role: "assistant", content }];
      setHistory(complete);
      store(storageKey, complete);
    } catch (err) {
      if (active.current === controller && !controller.signal.aborted) {
        setError(err instanceof Error ? err : new Error("Chat unavailable."));
        setRetryText(question.content);
        setHistory(history);
      }
    } finally {
      if (active.current === controller) {
        if (controller.signal.aborted) {
          setHistory(history);
          setRetryText(question.content);
        }
        active.current = null;
        setPending([]);
      }
    }
  }, [history, retryText, storageKey, provider]);

  function resetChat() {
    active.current?.abort();
    active.current = null;
    setPending([]);
    setHistory([]);
    setRetryText("");
    setError(undefined);
    store(storageKey, []);
  }

  const previous = retryText || history.at(-2)?.content;
  return {
    messages: [...history, ...pending], sendMessage, error, resetChat,
    status: pending.length ? "submitted" : "ready",
    waiting: pending.length === 1,
    stop: () => active.current?.abort(),
    retryText,
    retry: previous ? () => sendMessage({ text: previous, retry: true }) : undefined,
  };
}
