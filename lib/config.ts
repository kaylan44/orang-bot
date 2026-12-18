/** Central model + limit configuration. Model names are overridable via environment variables. */
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_EMBEDDING_MODEL = "gemini-embedding-001";
export const EMBEDDING_DIMENSIONS = 768;

export const LIMITS = {
  /** Max characters of a single user message. */
  maxMessageChars: 2000,
  /** Max characters of a single history message sent to the server. */
  maxHistoryMessageChars: 6000,
  /** Max number of history messages forwarded to Gemini. */
  maxHistoryMessages: 16,
  /** Max request body size in bytes. */
  maxBodyBytes: 64_000,
  /** Generation timeout in milliseconds. */
  generationTimeoutMs: 60_000,
} as const;

export const RAG = {
  topK: 5,
  /** Minimum cosine similarity for a chunk to be used (semantic mode). */
  minSemanticScore: 0.58,
  /** Minimum BM25 score (keyword fallback mode). */
  minKeywordScore: 1.5,
} as const;

export function getGenerationModel() {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
}

export function getEmbeddingModel() {
  return process.env.GEMINI_EMBEDDING_MODEL?.trim() || DEFAULT_EMBEDDING_MODEL;
}
