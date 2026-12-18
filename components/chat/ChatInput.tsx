"use client";

import { ArrowUp, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LIMITS } from "@/lib/config";
import { cn } from "@/lib/utils";

export function ChatInput({
  onSend,
  onStop,
  isStreaming,
  placeholder,
  autoFocusKey,
}: {
  onSend: (text: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  placeholder: string;
  /** Changes when the conversation changes, to refocus the composer. */
  autoFocusKey?: string;
}) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const max = LIMITS.maxMessageChars;
  const canSend = value.trim().length > 0 && value.length <= max && !isStreaming;

  // Auto-grow height.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) ref.current?.focus();
  }, [autoFocusKey]);

  const submit = () => {
    if (!canSend) return;
    onSend(value);
    setValue("");
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="rounded-2xl border border-line bg-surface p-2 shadow-soft transition focus-within:border-accent focus-within:shadow-lift"
    >
      <label htmlFor="chat-input" className="sr-only">
        Message
      </label>
      <textarea
        id="chat-input"
        ref={ref}
        rows={1}
        value={value}
        maxLength={max}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        className="scroll-thin block max-h-[200px] w-full resize-none bg-transparent px-2.5 py-2 text-[0.95rem] leading-relaxed text-ink outline-none placeholder:text-muted focus-visible:outline-none"
      />
      <div className="flex items-center justify-between gap-2 px-1.5 pt-1">
        <p className="text-[11px] text-muted" aria-live="polite">
          {value.length > max * 0.8 ? (
            <span className={cn(value.length >= max && "text-red-600")}>
              {value.length}/{max}
            </span>
          ) : (
            <span className="hidden sm:inline">Enter to send · Shift + Enter for a new line</span>
          )}
        </p>
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop generating"
            className="flex size-9 items-center justify-center rounded-xl bg-ink text-white transition hover:bg-ink/85"
          >
            <Square className="size-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send message"
            className="flex size-9 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
          >
            <ArrowUp className="size-4" strokeWidth={2.5} />
          </button>
        )}
      </div>
    </form>
  );
}
