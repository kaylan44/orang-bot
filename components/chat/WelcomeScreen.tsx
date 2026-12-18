import { BUSINESS_CONTEXTS, CONTEXT_IDS } from "@/config/business-contexts";
import type { ContextId } from "@/types/chat";
import { ContextCard } from "@/components/context/ContextCard";
import { ContextIcon } from "@/components/context/ContextIcon";
import { Logo } from "@/components/ui/Logo";
import { ChatSuggestions } from "./ChatSuggestions";

export function WelcomeScreen({
  contextId,
  onSelectContext,
  onPick,
}: {
  contextId: ContextId;
  onSelectContext: (id: ContextId) => void;
  onPick: (text: string) => void;
}) {
  const ctx = BUSINESS_CONTEXTS[contextId];
  return (
    <div className="animate-fade-up mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:py-14">
      <header className="flex flex-col items-center text-center">
        <Logo size={72} className="drop-shadow-sm" />
        <p className="mt-3 text-sm font-medium text-primary">OrangBot · Modern AI Assistant</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance text-ink sm:text-4xl">
          How can I help you today?
        </h1>
        <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-balance text-muted">
          A live demo of a business chatbot powered by Google Gemini. Pick an assistant: each one answers from its own
          knowledge base (RAG) and shows the sources it used. Ask in English or French.
        </p>
      </header>

      <section aria-label="Choose an assistant" className="grid gap-3 sm:grid-cols-2">
        {CONTEXT_IDS.map((id) => (
          <ContextCard
            key={id}
            context={BUSINESS_CONTEXTS[id]}
            selected={id === contextId}
            onSelect={() => onSelectContext(id)}
          />
        ))}
      </section>

      <section aria-label={`Suggested questions for ${ctx.name}`} className="space-y-3">
        <div className="rounded-2xl border border-line bg-surface/70 px-4 py-3 text-sm leading-relaxed text-ink/80">
          <ContextIcon id={contextId} className="mr-2 inline-flex size-6 rounded-md align-middle" iconClassName="size-3.5" />
          {ctx.welcome}
        </div>
        <ChatSuggestions suggestions={ctx.suggestions} onPick={onPick} />
      </section>
    </div>
  );
}
