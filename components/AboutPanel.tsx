"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/ui/Logo";

export function AboutPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="about-title"
      className="m-auto w-[min(640px,calc(100%-2rem))] rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-ink/30 backdrop:backdrop-blur-[2px]"
    >
      <div className="scroll-thin max-h-[85dvh] overflow-y-auto p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size={44} />
            <div>
              <h2 id="about-title" className="text-lg font-semibold tracking-tight">
                About OrangBot
              </h2>
              <p className="text-sm text-muted">Modern AI Assistant — portfolio demo</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-muted hover:bg-bg hover:text-ink">
            <X className="size-4" />
          </button>
        </div>

        <div className="prose-chat mt-5 text-sm">
          <p>
            OrangBot shows a real LLM integration in a web app: one chat interface, two business assistants, each grounded
            in its own documents.
          </p>
          <h3>Two assistants</h3>
          <ul>
            <li>
              <strong>Andromeda</strong> — Italian restaurant in London, based on the public information of the{" "}
              <a href="https://andromeda-italia.vercel.app/">Andromeda website</a>. Table requests are simulated only.
            </li>
            <li>
              <strong>Luma Atelier</strong> — a fictional jewellery e-shop. Products, prices and policies are demo data.
            </li>
          </ul>
          <h3>How it works</h3>
          <ol>
            <li>Knowledge documents are split into chunks and embedded with Gemini embeddings at build time (static, versioned index).</li>
            <li>Each question is embedded and compared only with the selected assistant&apos;s chunks (cosine similarity, relevance threshold).</li>
            <li>The best excerpts are sent to Gemini with a server-side system prompt; the answer is streamed back.</li>
            <li>The sources shown under each answer are exactly the excerpts given to the model.</li>
          </ol>
          <h3>Stack</h3>
          <p>Next.js (App Router) · React · TypeScript · Tailwind CSS · Google Gemini API (@google/genai) · React Markdown · LocalStorage.</p>
          <h3>Limits</h3>
          <ul>
            <li>No account: conversations are stored only in this browser.</li>
            <li>No real reservation, order or payment is ever made.</li>
            <li>Public demo with a simple per-instance rate limit; the free Gemini quota may run out.</li>
          </ul>
        </div>
      </div>
    </dialog>
  );
}
