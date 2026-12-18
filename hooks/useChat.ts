"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LIMITS } from "@/lib/config";
import { loadConversations, saveConversations } from "@/lib/storage";
import { titleFromMessage, uid } from "@/lib/utils";
import type { ChatMessage, ContextId, Conversation, StreamEvent } from "@/types/chat";

interface StreamingState {
  conversationId: string;
  messageId: string;
}

const NETWORK_ERROR = "Network error: the assistant could not be reached. Check your connection and try again.";

export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [contextId, setContextId] = useState<ContextId>("andromeda");
  const [streaming, setStreaming] = useState<StreamingState | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Load from LocalStorage once on the client.
  useEffect(() => {
    const stored = loadConversations();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from browser storage
    setConversations(stored);
    setHydrated(true);
  }, []);

  // Persist (debounced, so streaming tokens don't hammer LocalStorage).
  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => saveConversations(conversations), streaming ? 800 : 0);
    return () => window.clearTimeout(t);
  }, [conversations, hydrated, streaming]);

  // Abort any running generation on unmount.
  useEffect(() => () => abortRef.current?.abort(), []);

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;

  const updateMessage = useCallback(
    (conversationId: string, messageId: string, patch: (m: ChatMessage) => ChatMessage) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id !== conversationId
            ? c
            : { ...c, updatedAt: Date.now(), messages: c.messages.map((m) => (m.id === messageId ? patch(m) : m)) },
        ),
      );
    },
    [],
  );

  /** Streams an assistant answer for `messages` (whose last item is the user's question). */
  const runGeneration = useCallback(
    async (conversation: Conversation, messages: ChatMessage[]) => {
      const question = messages[messages.length - 1];
      const assistant: ChatMessage = { id: uid(), role: "assistant", content: "", timestamp: Date.now() };

      setConversations((prev) => {
        const exists = prev.some((c) => c.id === conversation.id);
        const next = { ...conversation, messages: [...messages, assistant], updatedAt: Date.now() };
        return exists ? prev.map((c) => (c.id === conversation.id ? next : c)) : [next, ...prev];
      });

      const controller = new AbortController();
      abortRef.current = controller;
      setStreaming({ conversationId: conversation.id, messageId: assistant.id });
      const patch = (fn: (m: ChatMessage) => ChatMessage) => updateMessage(conversation.id, assistant.id, fn);

      try {
        const history = messages
          .slice(0, -1)
          .filter((m) => m.status !== "error" && m.content.trim())
          .map((m) => ({ role: m.role, content: m.content }));

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contextId: conversation.contextId, history, message: question.content }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error || `The assistant is unavailable (HTTP ${res.status}).`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let finished = false;

        const handle = (event: StreamEvent) => {
          if (event.type === "meta") {
            patch((m) => ({ ...m, sources: event.sources, retrieval: event.retrieval }));
          } else if (event.type === "text") {
            patch((m) => ({ ...m, content: m.content + event.text }));
          } else if (event.type === "error") {
            patch((m) => ({ ...m, status: "error", error: event.message }));
          } else if (event.type === "done") {
            finished = true;
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buffer.indexOf("\n")) >= 0) {
            const line = buffer.slice(0, nl).trim();
            buffer = buffer.slice(nl + 1);
            if (!line) continue;
            try {
              handle(JSON.parse(line) as StreamEvent);
            } catch {
              /* ignore malformed line */
            }
          }
        }
        if (!finished) {
          patch((m) => (m.status ? m : { ...m, status: "error", error: "The answer was interrupted. Please try again." }));
        }
      } catch (err) {
        if (controller.signal.aborted) {
          patch((m) => ({ ...m, status: "stopped" }));
        } else {
          const message = err instanceof TypeError ? NETWORK_ERROR : (err as Error).message || NETWORK_ERROR;
          patch((m) => ({ ...m, status: "error", error: message }));
        }
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setStreaming((s) => (s?.messageId === assistant.id ? null : s));
      }
    },
    [updateMessage],
  );

  const send = useCallback(
    (text: string) => {
      const content = text.trim().slice(0, LIMITS.maxMessageChars);
      if (!content || streaming) return;
      const userMessage: ChatMessage = { id: uid(), role: "user", content, timestamp: Date.now() };

      // Never mix contexts: start a new conversation if the active one belongs to another assistant.
      let conversation = activeConversation;
      if (!conversation || conversation.contextId !== contextId) {
        const now = Date.now();
        conversation = { id: uid(), contextId, title: titleFromMessage(content), createdAt: now, updatedAt: now, messages: [] };
        setActiveId(conversation.id);
      }
      void runGeneration(conversation, [...conversation.messages, userMessage]);
    },
    [activeConversation, contextId, runGeneration, streaming],
  );

  /** Regenerates an assistant answer: same question, same context, fresh RAG search. */
  const regenerate = useCallback(
    (assistantMessageId: string) => {
      if (!activeConversation || streaming) return;
      const idx = activeConversation.messages.findIndex((m) => m.id === assistantMessageId);
      if (idx <= 0) return;
      const before = activeConversation.messages.slice(0, idx);
      if (before[before.length - 1]?.role !== "user") return;
      void runGeneration(activeConversation, before);
    },
    [activeConversation, runGeneration, streaming],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  const newChat = useCallback(
    (ctx?: ContextId) => {
      if (ctx) setContextId(ctx);
      setActiveId(null);
    },
    [],
  );

  const selectContext = useCallback(
    (ctx: ContextId) => {
      setContextId(ctx);
      // Switching assistant never reuses a conversation of the other context.
      if (activeConversation && activeConversation.contextId !== ctx) setActiveId(null);
    },
    [activeConversation],
  );

  const openConversation = useCallback(
    (id: string) => {
      const conv = conversations.find((c) => c.id === id);
      if (!conv) return;
      setActiveId(id);
      setContextId(conv.contextId);
    },
    [conversations],
  );

  const deleteConversation = useCallback(
    (id: string) => {
      if (streaming?.conversationId === id) abortRef.current?.abort();
      setConversations((prev) => prev.filter((c) => c.id !== id));
      setActiveId((current) => (current === id ? null : current));
    },
    [streaming],
  );

  return {
    hydrated,
    conversations,
    activeConversation,
    contextId,
    streaming,
    isStreaming: streaming !== null,
    send,
    stop,
    regenerate,
    newChat,
    selectContext,
    openConversation,
    deleteConversation,
  };
}

export type UseChat = ReturnType<typeof useChat>;
