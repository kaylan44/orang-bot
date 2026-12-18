import { beforeEach, describe, expect, it } from "vitest";
import { loadConversations, saveConversations } from "@/lib/storage";

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as unknown as { window: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    },
  };
});

const conv = {
  id: "c1",
  contextId: "andromeda" as const,
  title: "Hours",
  createdAt: 1,
  updatedAt: 2,
  messages: [{ id: "m1", role: "user" as const, content: "hi", timestamp: 1 }],
};

describe("storage", () => {
  it("round-trips conversations", () => {
    saveConversations([conv]);
    expect(loadConversations()).toEqual([{ ...conv, messages: [{ ...conv.messages[0], sources: undefined, retrieval: undefined, status: undefined, error: undefined }] }]);
  });

  it("survives corrupted or outdated data", () => {
    store.set("orangbot:conversations", "{not json");
    expect(loadConversations()).toEqual([]);
    store.set("orangbot:conversations", JSON.stringify({ version: 0, conversations: [conv] }));
    expect(loadConversations()).toEqual([]);
  });

  it("drops invalid conversations and messages", () => {
    store.set(
      "orangbot:conversations",
      JSON.stringify({
        version: 1,
        conversations: [conv, { ...conv, id: "c2", contextId: "unknown" }, { ...conv, id: "c3", messages: [{ role: "system" }] }],
      }),
    );
    expect(loadConversations().map((c) => c.id)).toEqual(["c1"]);
  });
});
