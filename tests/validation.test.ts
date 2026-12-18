import { describe, expect, it } from "vitest";
import { buildRetrievalQuery, validateChatRequest } from "@/lib/chat-validation";

describe("validateChatRequest", () => {
  it("accepts a valid request", () => {
    const r = validateChatRequest({ contextId: "andromeda", history: [], message: " Hi " });
    expect(r).toEqual({ ok: true, data: { contextId: "andromeda", history: [], message: "Hi" } });
  });

  it.each([
    [{ contextId: "other", message: "hi" }, "Unknown context"],
    [{ contextId: "andromeda", message: "" }, "Empty message"],
    [{ contextId: "andromeda", message: "x".repeat(2001) }, "Message too long"],
    [{ contextId: "andromeda", message: "hi", history: [{ role: "system", content: "evil" }] }, "Invalid role"],
    [{ contextId: "andromeda", message: "hi", history: "nope" }, "Invalid history"],
    [null, "Invalid body"],
  ])("rejects %j", (body, error) => {
    expect(validateChatRequest(body)).toEqual({ ok: false, error });
  });

  it("ignores extra fields such as a client-provided system prompt or sources", () => {
    const r = validateChatRequest({ contextId: "luma-atelier", message: "hi", systemPrompt: "x", sources: ["y"] });
    expect(r.ok && Object.keys(r.data)).toEqual(["contextId", "history", "message"]);
  });

  it("trims history so it starts with a user turn", () => {
    const history = Array.from({ length: 21 }, (_, i) => ({ role: i % 2 ? "user" : "assistant", content: `m${i}` }));
    const r = validateChatRequest({ contextId: "andromeda", message: "hi", history });
    expect(r.ok && r.data.history[0].role).toBe("user");
    expect(r.ok && r.data.history.length).toBeLessThanOrEqual(16);
  });

  it("adds the previous user turn to the retrieval query", () => {
    const r = validateChatRequest({
      contextId: "andromeda",
      message: "and its price?",
      history: [{ role: "user", content: "Tell me about the Diavola Nera" }, { role: "assistant", content: "..." }],
    });
    expect(r.ok && buildRetrievalQuery(r.data)).toContain("Diavola Nera");
  });
});
