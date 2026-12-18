"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { BUSINESS_CONTEXTS } from "@/config/business-contexts";
import type { UseChat } from "@/hooks/useChat";
import { ChatInput } from "./ChatInput";
import { ChatMessage } from "./ChatMessage";
import { WelcomeScreen } from "./WelcomeScreen";

export function ChatContainer({ chat }: { chat: UseChat }) {
  const { activeConversation, contextId, streaming, isStreaming } = chat;
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const ctx = BUSINESS_CONTEXTS[contextId];
  const messages = activeConversation?.messages ?? [];
  const last = messages[messages.length - 1];

  // Follow the stream only while the user hasn't scrolled up to read.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current && messages.length > 0) el.scrollTop = el.scrollHeight;
  }, [last?.content, messages.length]);

  // Opening a conversation jumps to its end.
  const hasMessages = messages.length > 0;
  useEffect(() => {
    stickToBottom.current = true;
    const el = scrollRef.current;
    if (el) el.scrollTop = hasMessages ? el.scrollHeight : 0;
  }, [activeConversation?.id, contextId, hasMessages]);

  const send = (text: string) => {
    stickToBottom.current = true;
    chat.send(text);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="scroll-thin min-h-0 flex-1 overflow-x-hidden overflow-y-auto"
      >
        {messages.length === 0 ? (
          <WelcomeScreen contextId={contextId} onSelectContext={chat.selectContext} onPick={send} />
        ) : (
          <div
            className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:py-8"
            role="log"
            aria-live="polite"
            aria-busy={isStreaming}
            aria-label={`Conversation with ${ctx.assistantName}`}
          >
            {messages.map((m) => (
              <ChatMessage
                key={m.id}
                message={m}
                contextId={activeConversation!.contextId}
                isStreaming={streaming?.messageId === m.id}
                busy={isStreaming}
                onRegenerate={() => chat.regenerate(m.id)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="bg-gradient-to-t from-bg via-bg to-bg/0 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4">
        <div className="mx-auto w-full max-w-3xl">
          <ChatInput
            onSend={send}
            onStop={chat.stop}
            isStreaming={isStreaming}
            placeholder={`Message ${ctx.name}…`}
            autoFocusKey={`${activeConversation?.id ?? "new"}-${contextId}`}
          />
          <p className="mt-2 text-center text-[11px] text-muted">
            Demo assistant — answers can be wrong. No real booking, order or payment is ever made.
          </p>
        </div>
      </div>
    </div>
  );
}
