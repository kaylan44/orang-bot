"use client";

import { Info, MessageSquare, Plus, Trash2 } from "lucide-react";
import { BUSINESS_CONTEXTS } from "@/config/business-contexts";
import { cn, relativeDay } from "@/lib/utils";
import type { ContextId, Conversation } from "@/types/chat";
import { Brand } from "@/components/ui/Logo";
import { ContextSelector } from "@/components/context/ContextSelector";

export interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  contextId: ContextId;
  hydrated: boolean;
  onNewChat: () => void;
  onSelectContext: (id: ContextId) => void;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onAbout: () => void;
  onNavigate?: () => void;
}

export function Sidebar({
  conversations,
  activeId,
  contextId,
  hydrated,
  onNewChat,
  onSelectContext,
  onOpen,
  onDelete,
  onAbout,
  onNavigate,
}: SidebarProps) {
  // History of the selected assistant only, grouped by day.
  const list = conversations.filter((c) => c.contextId === contextId);
  const otherCount = conversations.length - list.length;
  const groups = new Map<string, Conversation[]>();
  for (const c of list) {
    const key = relativeDay(c.updatedAt);
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  const ctx = BUSINESS_CONTEXTS[contextId];

  return (
    <nav aria-label="Conversations" className="flex h-full flex-col gap-4 bg-surface px-3 py-4">
      <div className="px-1">
        <Brand />
      </div>

      <button
        type="button"
        onClick={() => {
          onNewChat();
          onNavigate?.();
        }}
        className="flex items-center justify-center gap-2 rounded-xl bg-ink px-3 py-2.5 text-sm font-medium text-white shadow-soft transition hover:bg-ink/90 active:scale-[0.99]"
      >
        <Plus className="size-4" /> New chat
      </button>

      <div className="space-y-2">
        <p className="px-1 text-[11px] font-medium tracking-wide text-muted uppercase">Assistant</p>
        <ContextSelector value={contextId} onChange={onSelectContext} />
      </div>

      <div className="scroll-thin -mx-1 min-h-0 flex-1 overflow-y-auto px-1">
        <p className="px-1 pb-2 text-[11px] font-medium tracking-wide text-muted uppercase">
          {ctx.name} history
        </p>
        {hydrated && list.length === 0 && (
          <p className="px-1 text-sm leading-relaxed text-muted">
            No conversation yet. Ask {ctx.name} a question to start.
            {otherCount > 0 && (
              <span className="mt-1 block text-xs">
                {otherCount} conversation{otherCount > 1 ? "s" : ""} with the other assistant.
              </span>
            )}
          </p>
        )}
        {[...groups.entries()].map(([label, items]) => (
          <div key={label} className="mb-3">
            <p className="px-2 pb-1 text-xs text-muted">{label}</p>
            <ul className="space-y-0.5">
              {items.map((c) => (
                <li key={c.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      onOpen(c.id);
                      onNavigate?.();
                    }}
                    aria-current={c.id === activeId ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-lg py-2 pr-9 pl-2 text-left text-sm transition-colors",
                      c.id === activeId ? "bg-soft text-ink" : "text-ink/80 hover:bg-bg",
                    )}
                  >
                    <MessageSquare className="size-3.5 shrink-0 text-muted" aria-hidden />
                    <span className="truncate">{c.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(c.id)}
                    aria-label={`Delete conversation "${c.title}"`}
                    className="absolute top-1/2 right-1 -translate-y-1/2 rounded-md p-1.5 text-muted opacity-100 transition hover:bg-red-50 hover:text-red-600 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          onAbout();
          onNavigate?.();
        }}
        className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted transition hover:bg-bg hover:text-ink"
      >
        <Info className="size-4" /> About this project
      </button>
    </nav>
  );
}
