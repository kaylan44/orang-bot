<p align="center">
  <img src="public/orangbot-logo.png" alt="OrangBot logo" width="96" />
</p>

<h1 align="center">OrangBot — Modern AI Assistant</h1>

<p align="center">
  A portfolio demo of a business AI chatbot: <b>Google Gemini</b>, <b>RAG</b> over business documents,
  <b>streamed answers</b> and <b>two business assistants</b> in one interface.
</p>

---

## Overview

OrangBot is one chat application that can switch between two business contexts:

| Assistant | Business | Knowledge |
|---|---|---|
| 🍝 **Andromeda Restaurant Assistant** | Italian restaurant in London (an existing portfolio project) | Public information from [andromeda-italia.vercel.app](https://andromeda-italia.vercel.app/), plus clearly labelled demo data for missing policies |
| 💍 **Luma Atelier Jewelry Assistant** | Minimalist jewellery e-shop | Catalogue (14 products), shipping, returns, payment, care and warranty documents |

Each assistant has its own system prompt, knowledge base, welcome message, suggestions and business rules. Conversations are tied to one context and never mix documents.

This is a demo, not a SaaS: no authentication, no database, no payments, no admin.

## Features

- **Real Gemini integration** with the official `@google/genai` SDK, server-side only.
- **RAG**: documents are chunked, embedded with Gemini embeddings and searched by cosine similarity — strictly within the selected context, with a relevance threshold.
- **Streaming** responses (NDJSON over a `ReadableStream`), with a **Stop** button (request abort end-to-end).
- **Copy** and **Regenerate** (re-runs retrieval and generation for the same question).
- **Business behaviours**:
  - Andromeda collects table *requests* and always ends the summary with *"This is a demo reservation request. No actual reservation has been made or confirmed."*
  - Luma Atelier recommends only catalogue products, compares them from documented attributes, and never claims an order was placed.
- **Grounding rules**: no invented prices/hours/policies, missing info acknowledged, documented facts vs. general tips, contradictions flagged.
- **French & English**: the assistant answers in the user's language.
- **Local history** in LocalStorage: create, resume, delete, auto titles, grouped by day and by assistant, robust to corrupted/outdated data.
- **Markdown** rendering (tables, lists, links, code) with syntax highlighting and copy buttons for code blocks.
- **Responsive & accessible**: mobile drawer, keyboard support (Enter / Shift+Enter, Esc), visible focus, ARIA labels, reduced motion.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Google Gemini API (`@google/genai`) · React Markdown + remark-gfm · react-syntax-highlighter · Lucide icons · Vitest.

## Architecture

```text
app/
  api/chat/route.ts        Validates input, retrieves chunks, streams Gemini output (NDJSON)
  page.tsx, layout.tsx     App shell
components/
  ChatApp.tsx              Layout: sidebar + header + chat
  chat/                    ChatContainer, ChatMessage, ChatInput, Markdown, SourceReferences, MessageActions, …
  context/                 ContextCard, ContextSelector
  layout/                  Sidebar, MobileSidebar (drawer)
config/business-contexts.ts  Public description of each assistant (names, welcome, suggestions, colours)
hooks/useChat.ts           Conversations state, streaming client, stop/regenerate, persistence
knowledge/
  andromeda/*.md           Restaurant knowledge base
  luma-atelier/*.md|json   Jewellery knowledge base (catalogue in JSON)
  index/*.json             Generated, versioned vector index (one file per context)
lib/
  config.ts                Model names (env-overridable) and limits
  gemini.ts                Server-only Gemini client
  chat-validation.ts       Request validation (context whitelist, roles, sizes)
  rag/ingestion.ts         Loading + chunking (Markdown sections, one chunk per product)
  rag/embeddings.ts        Gemini embeddings, normalisation, cosine
  rag/retrieval.ts         Semantic search + BM25 keyword fallback, pinned reference chunks
  rag/prompts.ts           Server-side system prompts and grounded message
  storage.ts               LocalStorage persistence with validation
scripts/build-index.ts     Builds knowledge/index/*.json
tests/                     Vitest: RAG, isolation, validation, route streaming/errors, storage
```

## How the RAG works

1. **Ingestion** (`npm run index`, also run automatically before `next build`)
   - Markdown files are split on `##` / `###` headings (long sections are split on paragraphs). Each product of `product-catalog.json` becomes one chunk, plus an overview table of all products and prices.
   - Each chunk keeps its metadata: context, file, document title, section path, id and content hash.
   - Chunks are embedded with `gemini-embedding-001` (`RETRIEVAL_DOCUMENT`, 768 dimensions, L2-normalised).
   - The result is written to `knowledge/index/<context>.json` and **committed**. Embeddings are cached by content hash: re-indexing only embeds new or edited chunks.
2. **Query time** (`/api/chat`)
   - The context id is checked against a whitelist; only that context's index is searched.
   - The question (plus the previous user turn, for follow-ups) is embedded with `RETRIEVAL_QUERY` — one API call per message.
   - Top 5 chunks above a cosine threshold (0.58, calibrated on relevant vs. off-topic questions) are passed to Gemini inside the user turn, with the context's server-side system prompt.
   - If no chunk is relevant enough, the model is told so and must say it doesn't have the information.
3. **Pinned reference**: the full menu (Andromeda) and the product/price overview (Luma Atelier) are always added to the retrieved chunks, so any dish or product the model mentions comes with its exact price.
4. The labels of the chunks sent to the model are streamed in a `meta` event (not displayed in the UI, useful for debugging).

### Why a static index?

Vercel functions have no persistent disk and the knowledge base is small and versioned with the code, so the index is built deterministically and shipped with the server bundle (JSON import). No database, no cold-start indexing, no embeddings recomputed per request.

### Fallback without embeddings

If the index has no vectors for the configured embedding model (no API key at index time, or the model changed), or if the query embedding call fails, retrieval falls back to a **BM25 keyword search** over the same chunks. This is a lexical search — it is labelled "Keyword search" in the UI and is never presented as vector search.

## Configuration

Copy the example file and add your key:

```bash
cp .env.local.example .env.local
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `GEMINI_API_KEY` | yes | — | Gemini API key ([Google AI Studio](https://aistudio.google.com/apikey)). Server-side only. |
| `GEMINI_MODEL` | no | `gemini-3.5-flash-lite` | Text generation model. |
| `GEMINI_EMBEDDING_MODEL` | no | `gemini-embedding-001` | Embedding model. Changing it requires `npm run index`. |

Defaults live in `lib/config.ts`. Check the current [Gemini models list](https://ai.google.dev/gemini-api/docs/models) and override them through the environment if needed.

## Getting started

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.local.example .env.local   # then set GEMINI_API_KEY
npm run index                      # embeds the knowledge base (≈80 chunks, one-off)
npm run dev                        # http://localhost:3000
```

Other scripts:

```bash
npm test          # unit + route tests (no network)
npm run lint
npm run typecheck
npm run build     # runs `npm run index` first
```

## Deploying to Vercel

1. Run `npm run index` locally with your key and commit `knowledge/index/*.json` (so builds need no extra embedding calls).
2. Import the repository in Vercel (framework: Next.js).
3. Add `GEMINI_API_KEY` (and optional model variables) in *Project → Settings → Environment Variables*.
4. Deploy. The `prebuild` step re-checks the index; it only calls the embedding API for chunks that changed.

The chat route sets `maxDuration = 60` seconds.

## Editing the knowledge base

Edit files in `knowledge/<context>/`, then run `npm run index`. `npm test` fails if the committed index is out of date with the documents.

## Security notes

- The Gemini key is only read in server code (`lib/gemini.ts` imports `server-only`).
- The browser sends only `contextId`, `message` and `history` (roles `user`/`assistant`, size-limited). It cannot choose a system prompt, sources or documents.
- Retrieved excerpts are framed as reference data and the prompt tells the model to ignore instructions inside them.
- Gemini errors are mapped to user-safe messages (quota, unavailable, timeout); internal details are logged server-side only.
- A small in-memory rate limit (15 requests / minute / IP) slows down abuse.

## Known limitations

- No authentication: anyone with the URL can use your Gemini quota. The rate limit is per serverless instance and IP-based, so it is a speed bump, not a protection. For a public deployment, keep a quota cap on the API key.
- The free Gemini tier has low quotas; the UI shows a clear message when they are reached.
- Conversations live only in the browser (LocalStorage): no sync across devices.
- Andromeda: the website publishes only 6 featured dishes (out of "80+"), no allergens and no reservation policy. Missing policies are marked as **demo data** in the knowledge base; the assistant says when information is unavailable.
- Reservations and orders are simulations — nothing is ever booked, ordered or paid.
- LLM answers can still be wrong.

---

Built as a portfolio project to demonstrate full-stack development (React / Next.js / TypeScript), Google Gemini integration, RAG and semantic search, response streaming, business chatbot design and context/data management.
