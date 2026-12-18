"use client";

import { Check, Copy } from "lucide-react";
import { memo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import markup from "react-syntax-highlighter/dist/esm/languages/prism/markup";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import oneLight from "react-syntax-highlighter/dist/esm/styles/prism/one-light";
import remarkGfm from "remark-gfm";
import { useCopy } from "./MessageActions";

const LANGS = { bash, sh: bash, shell: bash, css, javascript, js: javascript, json, jsx, html: markup, xml: markup, python, py: python, tsx, typescript, ts: typescript };
for (const [name, lang] of Object.entries(LANGS)) SyntaxHighlighter.registerLanguage(name, lang);

function CodeBlock({ language, code }: { language: string; code: string }) {
  const { copied, copy } = useCopy();
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[#fafafa]">
      <div className="flex items-center justify-between border-b border-line px-3 py-1.5">
        <span className="font-mono text-[11px] text-muted">{language || "text"}</span>
        <button
          type="button"
          onClick={() => copy(code)}
          className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-muted hover:bg-surface hover:text-ink"
          aria-label="Copy code"
        >
          {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter
        language={language in LANGS ? language : undefined}
        style={oneLight}
        customStyle={{ margin: 0, padding: "0.85rem 1rem", background: "transparent", fontSize: "0.82rem" }}
        codeTagProps={{ style: { fontFamily: "var(--font-geist-mono), ui-monospace, monospace" } }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

/** react-markdown passes its AST `node` as a prop: drop it before spreading onto DOM elements. */
function withoutNode<T extends { node?: unknown }>({ node, ...rest }: T) {
  void node;
  return rest;
}

const components: Components = {
  a: (props) => <a {...withoutNode(props)} target="_blank" rel="noopener noreferrer" />,
  table: (props) => (
    <div className="scroll-thin overflow-x-auto rounded-xl border border-line">
      <table {...withoutNode(props)} />
    </div>
  ),
  pre: ({ children }) => <>{children}</>,
  code: (allProps) => {
    const { className, children, ...props } = withoutNode(allProps);
    const match = /language-([\w-]+)/.exec(className ?? "");
    const text = String(children ?? "");
    const isBlock = Boolean(match) || text.includes("\n");
    if (!isBlock) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return <CodeBlock language={match?.[1] ?? ""} code={text.replace(/\n$/, "")} />;
  },
};

export const Markdown = memo(function Markdown({ content }: { content: string }) {
  return (
    <div className="prose-chat">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
});
