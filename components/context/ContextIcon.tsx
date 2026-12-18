import { Gem, UtensilsCrossed } from "lucide-react";
import { BUSINESS_CONTEXTS } from "@/config/business-contexts";
import { cn } from "@/lib/utils";
import type { ContextId } from "@/types/chat";

const ICONS = { andromeda: UtensilsCrossed, "luma-atelier": Gem } as const;

/** Assistant badge: tinted square with the context's icon (no emoji-font dependency). */
export function ContextIcon({ id, className, iconClassName }: { id: ContextId; className?: string; iconClassName?: string }) {
  const ctx = BUSINESS_CONTEXTS[id];
  const Icon = ICONS[id];
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center", className)}
      style={{ background: ctx.accentSoft, color: ctx.accent }}
      aria-hidden
    >
      <Icon className={cn("size-4", iconClassName)} strokeWidth={2} />
    </span>
  );
}
