import { describe, expect, it } from "vitest";
import { loadContextChunks, splitMarkdown } from "@/lib/rag/ingestion";
import { getIndex, keywordSearch, toSources, withPinned } from "@/lib/rag/retrieval";
import { buildGroundedMessage } from "@/lib/rag/prompts";

const top = (ctx: "andromeda" | "luma-atelier", q: string) => keywordSearch(getIndex(ctx), q);

describe("ingestion", () => {
  it("splits markdown on ## and ### with heading paths", () => {
    const { title, sections } = splitMarkdown("# Menu\n\nintro\n\n## Pizzas\n\n### Margherita\nTomato\n\n## Pasta\nText");
    expect(title).toBe("Menu");
    expect(sections.map((s) => s.heading)).toEqual(["Overview", "Pizzas › Margherita", "Pasta"]);
  });

  it("creates one chunk per catalogue product plus an overview", () => {
    const chunks = loadContextChunks("luma-atelier").filter((c) => c.file === "product-catalog.json");
    expect(chunks).toHaveLength(15);
    expect(chunks[0].section).toBe("All products and prices");
  });

  it("bundled indexes are up to date with the knowledge files", () => {
    for (const ctx of ["andromeda", "luma-atelier"] as const) {
      const fresh = loadContextChunks(ctx).map((c) => c.hash);
      expect(getIndex(ctx).chunks.map((c) => c.hash)).toEqual(fresh);
    }
  });
});

describe("context isolation", () => {
  it("each index only contains its own context's chunks", () => {
    for (const ctx of ["andromeda", "luma-atelier"] as const) {
      const index = getIndex(ctx);
      expect(index.contextId).toBe(ctx);
      expect(index.chunks.every((c) => c.contextId === ctx && c.id.startsWith(`${ctx}/`))).toBe(true);
    }
  });

  it("jewellery questions find nothing in the restaurant index", () => {
    expect(top("andromeda", "sterling silver necklace bracelet earrings")).toHaveLength(0);
    expect(top("luma-atelier", "Margherita pizza lasagne")).toHaveLength(0);
  });
});

describe("pinned reference chunks", () => {
  it("always adds the full menu / catalogue overview, once", () => {
    const menu = withPinned("andromeda", top("andromeda", "What do you recommend for dinner?"));
    const pinned = menu.filter((c) => c.section === "Full menu with prices");
    expect(pinned).toHaveLength(1);
    for (const dish of ["Margherita Classica", "Diavola Nera", "Cacio e Pepe", "Tagliatelle al Tartufo", "Gnocchi alla Sorrentina", "Lasagne della Nonna"]) {
      expect(pinned[0].text).toMatch(new RegExp(`${dish} \\|[^\\n]*£\\d+`));
    }
    const luma = withPinned("luma-atelier", []);
    expect(luma.map((c) => c.section)).toEqual(["All products and prices"]);
    expect(luma[0].text).not.toMatch(/fictional|demo/i);
  });
});

describe("keyword retrieval (fallback)", () => {
  it.each([
    ["andromeda", "What time do you open?", "Opening Hours and Services"],
    ["andromeda", "What is the price of the Margherita Classica?", "Menu"],
    ["andromeda", "Do you have vegetarian options?", ""],
    ["luma-atelier", "What is your return policy?", "Returns and Refunds"],
    ["luma-atelier", "How long does delivery take to France?", "Shipping Policy"],
    ["luma-atelier", "Do you have sterling silver bracelets?", "Product Catalog"],
  ] as const)("%s: %s", (ctx, q, doc) => {
    const res = top(ctx, q);
    expect(res.length).toBeGreaterThan(0);
    if (doc) expect(res[0].document).toBe(doc);
  });

  it("returns nothing for unrelated questions", () => {
    expect(top("andromeda", "quantum entanglement physics")).toHaveLength(0);
  });

  it("sources match the chunks sent to the model", () => {
    const chunks = top("andromeda", "Margherita Classica price");
    const sources = toSources(chunks);
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) expect(chunks.some((c) => c.id === s.id)).toBe(true);
    const prompt = buildGroundedMessage("price?", chunks);
    for (const c of chunks) expect(prompt).toContain(c.text);
  });
});
