import { beforeEach, describe, expect, it, vi } from "vitest";

const generateContentStream = vi.fn();
vi.mock("@/lib/gemini", () => ({
  hasGeminiKey: () => false, // forces the keyword fallback: no network in tests
  getGemini: () => ({ models: { generateContentStream } }),
}));

const { POST } = await import("@/app/api/chat/route");

async function readEvents(res: Response) {
  const text = await res.text();
  return text.trim().split("\n").map((l) => JSON.parse(l));
}

function req(body: unknown, signal?: AbortSignal, ip = String(Math.random())) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
    signal,
  });
}

describe("POST /api/chat", () => {
  beforeEach(() => generateContentStream.mockReset());

  it("streams meta (sources) then text chunks then done", async () => {
    generateContentStream.mockImplementation(async function () {
      return (async function* () {
        yield { text: "We open " };
        yield { text: "at 12:00." };
      })();
    });
    const res = await POST(req({ contextId: "andromeda", message: "What time do you open?" }));
    expect(res.headers.get("content-type")).toContain("ndjson");
    const events = await readEvents(res);
    expect(events[0].type).toBe("meta");
    expect(events[0].sources.length).toBeGreaterThan(0);
    expect(events.filter((e) => e.type === "text").map((e) => e.text).join("")).toBe("We open at 12:00.");
    expect(events.at(-1)).toEqual({ type: "done" });

    const call = generateContentStream.mock.calls[0][0];
    expect(call.config.systemInstruction).toContain("ANDROMEDA");
    expect(call.contents.at(-1).parts[0].text).toContain("12:00");
  });

  it("uses the Luma Atelier prompt and documents for the luma context only", async () => {
    generateContentStream.mockResolvedValue((async function* () { yield { text: "ok" }; })());
    const res = await POST(req({ contextId: "luma-atelier", message: "What is your return policy?" }));
    const [meta] = await readEvents(res);
    expect(meta.sources.every((s: { id: string }) => s.id.startsWith("luma-atelier/"))).toBe(true);
    const call = generateContentStream.mock.calls[0][0];
    expect(call.config.systemInstruction).toContain("Luma Atelier");
    expect(call.contents.at(-1).parts[0].text).not.toContain("Margherita");
  });

  it("maps a Gemini quota error to a safe message", async () => {
    // The SDK surfaces API errors while iterating the stream.
    generateContentStream.mockImplementation(async () =>
      (async function* () {
        yield* [];
        throw Object.assign(new Error("RESOURCE_EXHAUSTED: quota exceeded for key AIza-secret"), { status: 429 });
      })(),
    );
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const events = await readEvents(await POST(req({ contextId: "andromeda", message: "Hours?" })));
    const err = events.find((e) => e.type === "error");
    expect(err.code).toBe("quota");
    expect(JSON.stringify(events).includes("AIza")).toBe(false);
    spy.mockRestore();
  });

  it("rejects invalid input with 400", async () => {
    const res = await POST(req({ contextId: "hacker", message: "hi" }));
    expect(res.status).toBe(400);
  });

  it("rate limits bursts from one IP", async () => {
    let last: Response | undefined;
    for (let i = 0; i < 16; i++) last = await POST(req({ contextId: "nope", message: "x" }, undefined, "1.2.3.4"));
    expect(last!.status).toBe(429);
  });

  it("stops quietly when the client aborts", async () => {
    const controller = new AbortController();
    generateContentStream.mockImplementation(async () =>
      (async function* () {
        yield { text: "partial" };
        controller.abort();
        yield { text: " more" };
      })(),
    );
    const events = await readEvents(await POST(req({ contextId: "andromeda", message: "Menu?" }, controller.signal)));
    expect(events.some((e) => e.type === "error")).toBe(false);
    expect(events.filter((e) => e.type === "text").map((e) => e.text).join("")).toBe("partial");
  });
});
