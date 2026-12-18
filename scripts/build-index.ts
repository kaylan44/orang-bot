/**
 * Builds the static knowledge indexes (knowledge/index/<context>.json).
 *
 *   npm run index            chunk + embed (needs GEMINI_API_KEY). Embeddings of unchanged
 *                            chunks are reused from the existing index (keyed by content hash),
 *                            so only new/edited chunks cost API calls.
 *   (no API key)             chunks are still written, missing vectors stay null and the app
 *                            uses the BM25 keyword fallback for that context.
 *
 * Runs automatically before `next build` (prebuild).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import { CONTEXT_IDS } from "@/config/business-contexts";
import { EMBEDDING_DIMENSIONS, getEmbeddingModel } from "@/lib/config";
import { embedTexts } from "@/lib/rag/embeddings";
import { KNOWLEDGE_DIR, loadContextChunks } from "@/lib/rag/ingestion";
import type { IndexedChunk, KnowledgeIndex } from "@/lib/rag/types";

const OUT_DIR = path.join(KNOWLEDGE_DIR, "index");

function readExisting(file: string): KnowledgeIndex | null {
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8")) as KnowledgeIndex;
  } catch {
    return null;
  }
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = getEmbeddingModel();
  const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
  const strict = process.argv.includes("--strict");
  mkdirSync(OUT_DIR, { recursive: true });

  for (const contextId of CONTEXT_IDS) {
    const file = path.join(OUT_DIR, `${contextId}.json`);
    const existing = readExisting(file);
    const cache = new Map<string, number[]>();
    if (existing?.embeddingModel === model && existing.dimensions === EMBEDDING_DIMENSIONS) {
      for (const c of existing.chunks) if (c.embedding) cache.set(c.hash, c.embedding);
    }

    const chunks = loadContextChunks(contextId);
    const missing = chunks.filter((c) => !cache.has(c.hash));

    if (missing.length && ai) {
      console.log(`[index] ${contextId}: embedding ${missing.length} chunk(s) with ${model}…`);
      const vectors = await embedTexts(ai, model, missing.map((c) => c.text), "RETRIEVAL_DOCUMENT", undefined, {
        retryOnQuota: true,
        batchSize: 40,
      });
      missing.forEach((c, i) => cache.set(c.hash, vectors[i]));
    } else if (missing.length) {
      const msg = `[index] ${contextId}: ${missing.length} chunk(s) without embeddings (no GEMINI_API_KEY) — keyword fallback will be used.`;
      if (strict) throw new Error(msg);
      console.warn(msg);
    }

    const indexed: IndexedChunk[] = chunks.map((c) => ({ ...c, embedding: cache.get(c.hash) ?? null }));
    const complete = indexed.every((c) => c.embedding);
    const index: KnowledgeIndex = {
      version: 1,
      contextId,
      embeddingModel: complete ? model : null,
      dimensions: EMBEDDING_DIMENSIONS,
      generatedAt: new Date().toISOString(),
      chunks: indexed,
    };

    // Keep the file byte-identical when nothing changed (stable git diffs).
    const unchanged =
      existing &&
      JSON.stringify({ ...existing, generatedAt: "" }) === JSON.stringify({ ...index, generatedAt: "" });
    if (!unchanged) writeFileSync(file, `${JSON.stringify(index)}\n`);
    console.log(
      `[index] ${contextId}: ${chunks.length} chunks, ${complete ? `semantic (${model})` : "keyword-only"}${unchanged ? " — unchanged" : ""}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
