"use client";

import { AlertCircle, CircleStop } from "lucide-react";
import { BUSINESS_CONTEXTS } from "@/config/business-contexts";
import type { ChatMessage as Message, ContextId } from "@/types/chat";
import { ContextIcon } from "@/components/context/ContextIcon";
import { Logo } from "@/components/ui/Logo";
import { Markdown } from "./Markdown";
import { MessageActions } from "./MessageActions";

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 py-2" role="status" aria-label="The assistant is thinking">
      {[0, 1, 2].map((i) => (
        <span key={i} className="typing-dot size-1.5 rounded-full bg-primary" />
      ))}
    </div>
  );
}

export function ChatMessage({
  message,
  contextId,
  isStreaming,
  busy,
  onRegenerate,
}: {
  message: Message;
  contextId: ContextId;
  isStreaming: boolean;
  busy: boolean;
  onRegenerate: () => void;
}) {
  if (message.role === "user") {
    return (
      <div className="animate-fade-up flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[0.95rem] leading-relaxed whitespace-pre-wrap text-white shadow-soft sm:max-w-[75%]">
          {message.content}
        </div>
      </div>
    );
  }

  const ctx = BUSINESS_CONTEXTS[contextId];
  const empty = !message.content;

  return (
    <div className="animate-fade-up flex gap-3">
      <div className="relative mt-0.5 size-9 shrink-0" aria-hidden>
        <span className="flex size-9 items-center justify-center rounded-full bg-surface ring-1 ring-line">
          <Logo size={28} />
        </span>
        <ContextIcon
          id={contextId}
          className="absolute -right-1 -bottom-1 size-[18px] rounded-full ring-2 ring-bg"
          iconClassName="size-2.5"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="sr-only">{ctx.assistantName} said:</p>
        <div className="rounded-2xl rounded-tl-md border border-line bg-surface px-4 py-3 shadow-soft">
          {empty && isStreaming ? <TypingIndicator /> : !empty && <Markdown content={message.content} />}
          {message.status === "error" && (
            <p role="alert" className="mt-2 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              <AlertCircle className="mt-0.5 size-4 shrink-0" /> {message.error}
            </p>
          )}
          {message.status === "stopped" && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
              <CircleStop className="size-3.5" /> Generation stopped
            </p>
          )}
        </div>
        {!isStreaming && <MessageActions content={message.content} onRegenerate={onRegenerate} disabled={busy} />}
      </div>
    </div>
  );
}
