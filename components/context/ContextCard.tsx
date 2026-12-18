import { Check } from "lucide-react";
import type { BusinessContext } from "@/config/business-contexts";
import { cn } from "@/lib/utils";
import { ContextIcon } from "./ContextIcon";

export function ContextCard({
  context,
  selected,
  onSelect,
}: {
  context: BusinessContext;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group relative flex w-full flex-col gap-3 rounded-2xl border bg-surface p-4 text-left transition-all duration-200 sm:p-5",
        selected ? "shadow-lift" : "border-line shadow-soft hover:-translate-y-0.5 hover:border-accent/60",
      )}
      style={selected ? { borderColor: context.accent } : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <ContextIcon id={context.id} className="size-11 rounded-xl" iconClassName="size-5" />
        <span
          className={cn(
            "flex size-5 items-center justify-center rounded-full border transition-colors",
            selected ? "text-white" : "border-line text-transparent",
          )}
          style={selected ? { background: context.accent, borderColor: context.accent } : undefined}
          aria-hidden
        >
          <Check className="size-3" strokeWidth={3} />
        </span>
      </div>
      <div>
        <p className="font-semibold tracking-tight text-ink">{context.name}</p>
        <p className="text-xs font-medium" style={{ color: context.accent }}>
          {context.kind}
        </p>
      </div>
      <p className="text-sm leading-relaxed text-muted">{context.description}</p>
    </button>
  );
}
