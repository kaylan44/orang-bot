"use client";

import { Check, Copy, RotateCcw } from "lucide-react";
import { useState } from "react";

export function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  return { copied, copy };
}

export function MessageActions({
  content,
  onRegenerate,
  disabled,
}: {
  content: string;
  onRegenerate: () => void;
  disabled: boolean;
}) {
  const { copied, copy } = useCopy();
  const btn =
    "flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted transition hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-40";
  return (
    <div className="mt-1.5 flex items-center gap-1">
      {content && (
        <button type="button" className={btn} onClick={() => copy(content)} aria-label="Copy response">
          {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      )}
      <button type="button" className={btn} onClick={onRegenerate} disabled={disabled} aria-label="Regenerate response">
        <RotateCcw className="size-3.5" />
        <span>Regenerate</span>
      </button>
    </div>
  );
}
