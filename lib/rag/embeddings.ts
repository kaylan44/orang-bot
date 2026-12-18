import type { GoogleGenAI } from "@google/genai";
import { EMBEDDING_DIMENSIONS } from "@/lib/config";

export type EmbeddingTask = "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";

/** L2-normalise: required by gemini-embedding-001 when outputDimensionality < 3072. */
export function normalize(vector: number[]): number[] {
  const norm = Math.sqrt(vector.reduce((s, v) => s + v * v, 0));
  return norm === 0 ? vector : vector.map((v) => v / norm);
}

/** Dot product of two normalised vectors = cosine similarity. */
export function cosine(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

function retryDelayMs(err: unknown): number | null {
  const e = err as { status?: number; message?: string };
  if (e?.status !== 429) return null;
  const m = /retry in ([\d.]+)s|"retryDelay":"(\d+)s"/.exec(e.message ?? "");
  return Math.ceil(Number(m?.[1] ?? m?.[2] ?? 60) * 1000) + 1000;
}

/**
 * Embeds a list of texts (one vector per text), in batches.
 * With `retryOnQuota`, waits and retries when the per-minute quota is hit (indexing script only:
 * at request time we never wait, the caller falls back to keyword search instead).
 */
export async function embedTexts(
  ai: GoogleGenAI,
  model: string,
  texts: string[],
  taskType: EmbeddingTask,
  signal?: AbortSignal,
  { retryOnQuota = false, batchSize = 50 }: { retryOnQuota?: boolean; batchSize?: number } = {},
): Promise<number[][]> {
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    let res;
    for (let attempt = 0; ; attempt++) {
      try {
        res = await ai.models.embedContent({
          model,
          contents: batch,
          config: { taskType, outputDimensionality: EMBEDDING_DIMENSIONS, abortSignal: signal },
        });
        break;
      } catch (err) {
        const wait = retryDelayMs(err);
        if (!retryOnQuota || wait === null || attempt >= 4) throw err;
        console.warn(`[embeddings] quota reached, retrying in ${Math.round(wait / 1000)}s…`);
        await new Promise((r) => setTimeout(r, wait));
      }
    }
    const vectors = res.embeddings?.map((e) => e.values ?? []) ?? [];
    if (vectors.length !== batch.length || vectors.some((v) => v.length === 0)) {
      throw new Error(`Embedding API returned ${vectors.length} vectors for ${batch.length} texts`);
    }
    out.push(...vectors.map(normalize));
  }
  return out;
}
