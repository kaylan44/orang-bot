"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Sidebar, type SidebarProps } from "./Sidebar";

/** Drawer version of the sidebar for small screens. */
export function MobileSidebar({ open, onClose, ...props }: SidebarProps & { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div className={open ? "fixed inset-0 z-40 md:hidden" : "pointer-events-none fixed inset-0 z-40 md:hidden"} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-ink/30 backdrop-blur-[2px] transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        className={`absolute inset-y-0 left-0 w-[84%] max-w-[300px] shadow-2xl transition-transform duration-250 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <Sidebar {...props} onNavigate={onClose} />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="absolute top-4 right-3 rounded-lg p-2 text-muted hover:bg-bg hover:text-ink"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
