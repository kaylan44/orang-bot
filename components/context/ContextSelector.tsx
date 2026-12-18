import { BUSINESS_CONTEXTS, CONTEXT_IDS } from "@/config/business-contexts";
import { cn } from "@/lib/utils";
import type { ContextId } from "@/types/chat";
import { Gem, UtensilsCrossed } from "lucide-react";

/** Compact segmented control to switch assistant (sidebar / header). */
export function ContextSelector({
  value,
  onChange,
  className,
}: {
  value: ContextId;
  onChange: (id: ContextId) => void;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label="Choose an assistant" className={cn("grid grid-cols-2 gap-1 rounded-xl bg-bg p-1", className)}>
      {CONTEXT_IDS.map((id) => {
        const ctx = BUSINESS_CONTEXTS[id];
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-all",
              active ? "bg-surface text-ink shadow-soft" : "text-muted hover:text-ink",
            )}
          >
            {id === "andromeda" ? (
              <UtensilsCrossed className="size-3.5" style={{ color: active ? ctx.accent : undefined }} aria-hidden />
            ) : (
              <Gem className="size-3.5" style={{ color: active ? ctx.accent : undefined }} aria-hidden />
            )}
            <span className="truncate">{ctx.name}</span>
          </button>
        );
      })}
    </div>
  );
}
