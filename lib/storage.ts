import { isContextId } from "@/config/business-contexts";
import type { ChatMessage, Conversation, SourceRef } from "@/types/chat";

const STORAGE_KEY = "orangbot:conversations";
const VERSION = 1;
const MAX_CONVERSATIONS = 60;

interface StoredData {
  version: number;
  conversations: Conversation[];
}

const isStr = (v: unknown): v is string => typeof v === "string";
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function sanitizeSources(v: unknown): SourceRef[] | undefined {
  if (!Array.isArray(v)) return undefined;
  return v
    .filter((s) => s && isStr(s.id) && isStr(s.label))
    .map((s) => ({ id: s.id, label: s.label, document: isStr(s.document) ? s.document : "" }));
}

function sanitizeMessage(v: unknown): ChatMessage | null {
  if (!v || typeof v !== "object") return null;
  const m = v as Record<string, unknown>;
  if (!isStr(m.id) || (m.role !== "user" && m.role !== "assistant") || !isStr(m.content)) return null;
  return {
    id: m.id,
    role: m.role,
    content: m.content,
    timestamp: isNum(m.timestamp) ? m.timestamp : Date.now(),
    sources: sanitizeSources(m.sources),
    retrieval: m.retrieval === "semantic" || m.retrieval === "keyword" ? m.retrieval : undefined,
    status: m.status === "error" || m.status === "stopped" ? m.status : undefined,
    error: isStr(m.error) ? m.error : undefined,
  };
}

function sanitizeConversation(v: unknown): Conversation | null {
  if (!v || typeof v !== "object") return null;
  const c = v as Record<string, unknown>;
  if (!isStr(c.id) || !isContextId(c.contextId) || !Array.isArray(c.messages)) return null;
  const messages = c.messages.map(sanitizeMessage).filter((m): m is ChatMessage => m !== null);
  if (messages.length === 0) return null;
  return {
    id: c.id,
    contextId: c.contextId,
    title: isStr(c.title) && c.title.trim() ? c.title : "Conversation",
    createdAt: isNum(c.createdAt) ? c.createdAt : Date.now(),
    updatedAt: isNum(c.updatedAt) ? c.updatedAt : Date.now(),
    messages,
  };
}

/** Loads conversations, tolerating missing, corrupted or outdated data. */
export function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as Partial<StoredData>;
    if (!data || data.version !== VERSION || !Array.isArray(data.conversations)) return [];
    return data.conversations
      .map(sanitizeConversation)
      .filter((c): c is Conversation => c !== null)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]) {
  if (typeof window === "undefined") return;
  const data: StoredData = {
    version: VERSION,
    conversations: conversations
      .filter((c) => c.messages.length > 0)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_CONVERSATIONS),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Quota exceeded or storage disabled: keep working in memory.
  }
}
