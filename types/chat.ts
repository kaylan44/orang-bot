export type ContextId = "andromeda" | "luma-atelier";

export type Role = "user" | "assistant";

export interface SourceRef {
  /** Chunk id in the knowledge index. */
  id: string;
  /** Human label, e.g. "Menu — Pizzas". */
  label: string;
  document: string;
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  sources?: SourceRef[];
  /** How the sources were retrieved (semantic embeddings or keyword fallback). */
  retrieval?: RetrievalMode;
  /** Set when generation failed or was stopped. */
  status?: "error" | "stopped";
  error?: string;
}

export interface Conversation {
  id: string;
  contextId: ContextId;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export type RetrievalMode = "semantic" | "keyword";

/** Events streamed by /api/chat as newline-delimited JSON. */
export type StreamEvent =
  | { type: "meta"; sources: SourceRef[]; retrieval: RetrievalMode }
  | { type: "text"; text: string }
  | { type: "error"; message: string; code: string }
  | { type: "done" };
