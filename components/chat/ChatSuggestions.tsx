import { ArrowUpRight } from "lucide-react";

export function ChatSuggestions({ suggestions, onPick }: { suggestions: string[]; onPick: (s: string) => void }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {suggestions.map((s) => (
        <li key={s}>
          <button
            type="button"
            onClick={() => onPick(s)}
            className="group flex h-full w-full items-start justify-between gap-2 rounded-xl border border-line bg-surface px-3.5 py-3 text-left text-sm text-ink/85 transition hover:border-accent hover:text-ink"
          >
            <span>{s}</span>
            <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-muted transition group-hover:text-primary" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}
