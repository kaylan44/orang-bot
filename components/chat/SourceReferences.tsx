import { FileText } from "lucide-react";
import type { RetrievalMode, SourceRef } from "@/types/chat";

export function SourceReferences({ sources, retrieval }: { sources?: SourceRef[]; retrieval?: RetrievalMode }) {
  if (!sources?.length) return null;
  return (
    <div className="mt-3 rounded-xl border border-line bg-bg/60 px-3 py-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">Sources</p>
        {retrieval && (
          <span
            className="rounded-full bg-surface px-2 py-0.5 text-[10px] text-muted ring-1 ring-line"
            title={
              retrieval === "semantic"
                ? "Retrieved with Gemini embeddings (semantic search)"
                : "Retrieved with keyword search (embedding index unavailable)"
            }
          >
            {retrieval === "semantic" ? "Semantic search" : "Keyword search"}
          </span>
        )}
      </div>
      <ul className="flex flex-wrap gap-1.5">
        {sources.map((s) => (
          <li
            key={s.id}
            className="flex max-w-full items-start gap-1.5 rounded-lg bg-surface px-2 py-1 text-xs text-ink/80 ring-1 ring-line"
          >
            <FileText className="mt-0.5 size-3 shrink-0 text-primary" aria-hidden />
            <span className="break-words">{s.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
