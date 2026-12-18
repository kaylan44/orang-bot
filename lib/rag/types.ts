import type { ContextId } from "@/types/chat";

export interface Chunk {
  /** Stable id: `<context>/<document-file>#<n>`. */
  id: string;
  contextId: ContextId;
  /** Source file name, e.g. menu.md. */
  file: string;
  /** Human document title, e.g. "Menu". */
  document: string;
  /** Section heading path, e.g. "Pizzas › Margherita Classica". */
  section: string;
  /** Text sent to the model (includes document + section header). */
  text: string;
  /** sha1 of `text`, used to reuse cached embeddings. */
  hash: string;
}

export interface IndexedChunk extends Chunk {
  embedding: number[] | null;
}

export interface KnowledgeIndex {
  version: 1;
  contextId: ContextId;
  embeddingModel: string | null;
  dimensions: number;
  generatedAt: string;
  chunks: IndexedChunk[];
}
