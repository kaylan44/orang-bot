import { isContextId } from "@/config/business-contexts";
import { LIMITS } from "@/lib/config";
import type { ContextId, Role } from "@/types/chat";

export interface ChatRequest {
  contextId: ContextId;
  history: { role: Role; content: string }[];
  message: string;
}

export type ValidationResult = { ok: true; data: ChatRequest } | { ok: false; error: string };

/**
 * Validates the untrusted request body. Only roles, text contents and a known context id
 * are accepted: the browser can never send a system prompt, sources or documents.
 */
export function validateChatRequest(body: unknown): ValidationResult {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid body" };
  const { contextId, history, message } = body as Record<string, unknown>;

  if (!isContextId(contextId)) return { ok: false, error: "Unknown context" };
  if (typeof message !== "string" || !message.trim()) return { ok: false, error: "Empty message" };
  if (message.length > LIMITS.maxMessageChars) return { ok: false, error: "Message too long" };
  if (history !== undefined && !Array.isArray(history)) return { ok: false, error: "Invalid history" };

  const cleanHistory: ChatRequest["history"] = [];
  for (const item of (history as unknown[] | undefined) ?? []) {
    if (!item || typeof item !== "object") return { ok: false, error: "Invalid history item" };
    const { role, content } = item as Record<string, unknown>;
    if (role !== "user" && role !== "assistant") return { ok: false, error: "Invalid role" };
    if (typeof content !== "string") return { ok: false, error: "Invalid content" };
    if (!content.trim()) continue;
    cleanHistory.push({ role, content: content.slice(0, LIMITS.maxHistoryMessageChars) });
  }

  // Keep the most recent messages, starting with a user turn (Gemini expects user first).
  let trimmed = cleanHistory.slice(-LIMITS.maxHistoryMessages);
  while (trimmed.length && trimmed[0].role !== "user") trimmed = trimmed.slice(1);

  return { ok: true, data: { contextId, history: trimmed, message: message.trim() } };
}

/** Builds the retrieval query: current message + previous user turn, so follow-ups ("and the price?") still retrieve well. */
export function buildRetrievalQuery(req: ChatRequest): string {
  const previousUser = [...req.history].reverse().find((m) => m.role === "user");
  return previousUser ? `${req.message}\n${previousUser.content.slice(0, 500)}` : req.message;
}
