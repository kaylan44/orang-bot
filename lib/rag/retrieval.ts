import type { ContextId, RetrievalMode, SourceRef } from "@/types/chat";
import { getEmbeddingModel, RAG } from "@/lib/config";
import { getGemini, hasGeminiKey } from "@/lib/gemini";
import { cosine, embedTexts } from "./embeddings";
import { bm25Scores } from "./keyword";
import type { IndexedChunk, KnowledgeIndex } from "./types";
import andromedaIndex from "@/knowledge/index/andromeda.json";
import lumaIndex from "@/knowledge/index/luma-atelier.json";

/** Static, versioned indexes bundled with the server code: no runtime disk access needed. */
const INDEXES: Record<ContextId, KnowledgeIndex> = {
  andromeda: andromedaIndex as KnowledgeIndex,
  "luma-atelier": lumaIndex as KnowledgeIndex,
};

/**
 * Small reference sections always sent with the retrieved chunks, so every dish or product
 * the model mentions comes with its price (the menu and catalogue are short).
 */
const PINNED_SECTIONS: Record<ContextId, { file: string; section: string }> = {
  andromeda: { file: "menu.md", section: "Full menu with prices" },
  "luma-atelier": { file: "product-catalog.json", section: "All products and prices" },
};

export interface RetrievedChunk extends IndexedChunk {
  score: number;
}

export interface RetrievalResult {
  chunks: RetrievedChunk[];
  mode: RetrievalMode;
}

export function getIndex(contextId: ContextId): KnowledgeIndex {
  return INDEXES[contextId];
}

/** True when the bundled index has vectors for the configured embedding model. */
export function canUseSemantic(index: KnowledgeIndex): boolean {
  return (
    hasGeminiKey() &&
    index.embeddingModel === getEmbeddingModel() &&
    index.chunks.length > 0 &&
    index.chunks.every((c) => Array.isArray(c.embedding) && c.embedding.length > 0)
  );
}

export function keywordSearch(index: KnowledgeIndex, query: string): RetrievedChunk[] {
  const scores = bm25Scores(query, index.chunks.map((c) => c.text));
  return rank(index.chunks, scores, RAG.minKeywordScore);
}

function rank(chunks: IndexedChunk[], scores: number[], min: number): RetrievedChunk[] {
  return chunks
    .map((c, i) => ({ ...c, score: scores[i] }))
    .filter((c) => c.score >= min)
    .sort((a, b) => b.score - a.score)
    .slice(0, RAG.topK);
}

/**
 * Retrieves the most relevant chunks for a query, ONLY from the given context's index.
 * Semantic (embedding) search when available, otherwise BM25 keyword fallback.
 */
export async function retrieve(
  contextId: ContextId,
  query: string,
  signal?: AbortSignal,
): Promise<RetrievalResult> {
  const index = getIndex(contextId);

  if (canUseSemantic(index)) {
    try {
      const [queryVector] = await embedTexts(
        getGemini(),
        getEmbeddingModel(),
        [query],
        "RETRIEVAL_QUERY",
        signal,
      );
      const scores = index.chunks.map((c) => cosine(queryVector, c.embedding!));
      return { chunks: withPinned(contextId, rank(index.chunks, scores, RAG.minSemanticScore)), mode: "semantic" };
    } catch (err) {
      if (signal?.aborted) throw err;
      console.warn("[rag] query embedding failed, using keyword fallback:", (err as Error).message);
    }
  }
  return { chunks: withPinned(contextId, keywordSearch(index, query)), mode: "keyword" };
}

/** Adds the context's pinned reference chunk(s) when retrieval didn't already pick them. */
export function withPinned(contextId: ContextId, chunks: RetrievedChunk[]): RetrievedChunk[] {
  const pin = PINNED_SECTIONS[contextId];
  const pinned = getIndex(contextId).chunks.filter((c) => c.file === pin.file && c.section === pin.section);
  const missing = pinned.filter((p) => !chunks.some((c) => c.id === p.id));
  return [...chunks, ...missing.map((c) => ({ ...c, score: 0 }))];
}

/** One source per (document, section) actually sent to the model. */
export function toSources(chunks: RetrievedChunk[]): SourceRef[] {
  const seen = new Set<string>();
  const sources: SourceRef[] = [];
  for (const c of chunks) {
    const label = `${c.document} — ${c.section}`;
    if (seen.has(label)) continue;
    seen.add(label);
    sources.push({ id: c.id, label, document: c.document });
  }
  return sources;
}
