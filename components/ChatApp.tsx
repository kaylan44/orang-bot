"use client";

import { Menu, SquarePen } from "lucide-react";
import { useCallback, useState } from "react";
import { BUSINESS_CONTEXTS } from "@/config/business-contexts";
import { useChat } from "@/hooks/useChat";
import { AboutPanel } from "./AboutPanel";
import { ChatContainer } from "./chat/ChatContainer";
import { ContextIcon } from "./context/ContextIcon";
import { ContextSelector } from "./context/ContextSelector";
import { MobileSidebar } from "./layout/MobileSidebar";
import { Sidebar } from "./layout/Sidebar";

export function ChatApp() {
  const chat = useChat();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const ctx = BUSINESS_CONTEXTS[chat.contextId];

  const sidebarProps = {
    conversations: chat.conversations,
    activeId: chat.activeConversation?.id ?? null,
    contextId: chat.contextId,
    hydrated: chat.hydrated,
    onNewChat: () => chat.newChat(),
    onSelectContext: chat.selectContext,
    onOpen: chat.openConversation,
    onDelete: chat.deleteConversation,
    onAbout: () => setAboutOpen(true),
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden">
      <aside className="hidden w-72 shrink-0 border-r border-line md:block">
        <Sidebar {...sidebarProps} />
      </aside>
      <MobileSidebar {...sidebarProps} open={drawerOpen} onClose={closeDrawer} />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-surface/80 px-3 backdrop-blur sm:px-4">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="rounded-lg p-2 text-ink hover:bg-bg md:hidden"
          >
            <Menu className="size-5" />
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <ContextIcon id={chat.contextId} className="size-8 rounded-lg" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold">{chat.activeConversation?.title ?? ctx.assistantName}</p>
              <p className="truncate text-xs text-muted">{chat.activeConversation ? ctx.assistantName : ctx.kind}</p>
            </div>
          </div>
          <ContextSelector value={chat.contextId} onChange={chat.selectContext} className="hidden w-64 lg:grid" />
          <button
            type="button"
            onClick={() => chat.newChat()}
            aria-label="New chat"
            title="New chat"
            className="rounded-lg p-2 text-muted hover:bg-bg hover:text-ink"
          >
            <SquarePen className="size-[18px]" />
          </button>
        </header>
        <ChatContainer chat={chat} />
      </main>

      <AboutPanel open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
