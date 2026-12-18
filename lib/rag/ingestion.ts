/**
 * Loads the static knowledge base and splits it into chunks.
 * Node-only: used by scripts/build-index.ts and tests, never at request time.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { ContextId } from "@/types/chat";
import type { Chunk } from "./types";

const MAX_CHUNK_CHARS = 2200;

export const KNOWLEDGE_DIR = path.join(process.cwd(), "knowledge");

function sha1(text: string) {
  return createHash("sha1").update(text).digest("hex");
}

function titleFromFile(file: string) {
  return file
    .replace(/\.(md|json)$/, "")
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Splits long text on paragraph boundaries so each piece stays under MAX_CHUNK_CHARS. */
function splitLong(body: string): string[] {
  if (body.length <= MAX_CHUNK_CHARS) return [body];
  const parts: string[] = [];
  let current = "";
  for (const para of body.split(/\n{2,}/)) {
    if (current && current.length + para.length + 2 > MAX_CHUNK_CHARS) {
      parts.push(current);
      current = "";
    }
    current = current ? `${current}\n\n${para}` : para;
  }
  if (current) parts.push(current);
  return parts;
}

interface Section {
  heading: string;
  body: string;
}

/**
 * Splits a markdown document on `##` and `###` headings.
 * A `###` section keeps its parent `##` heading in its path ("Pizzas › Margherita Classica").
 */
export function splitMarkdown(markdown: string): { title: string | null; sections: Section[] } {
  const lines = markdown.split(/\r?\n/);
  let title: string | null = null;
  let h2 = "";
  let current: Section = { heading: "Overview", body: "" };
  const sections: Section[] = [];

  const flush = () => {
    const body = current.body.trim();
    if (body) sections.push({ heading: current.heading, body });
  };

  for (const line of lines) {
    const h1m = /^#\s+(.*)$/.exec(line);
    const h2m = /^##\s+(.*)$/.exec(line);
    const h3m = /^###\s+(.*)$/.exec(line);
    if (h1m && !title) {
      title = h1m[1].trim();
      continue;
    }
    if (h2m) {
      flush();
      h2 = h2m[1].trim();
      current = { heading: h2, body: "" };
      continue;
    }
    if (h3m) {
      flush();
      const h3 = h3m[1].trim();
      current = { heading: h2 ? `${h2} › ${h3}` : h3, body: "" };
      continue;
    }
    current.body += `${line}\n`;
  }
  flush();
  return { title, sections };
}

function makeChunks(
  contextId: ContextId,
  file: string,
  document: string,
  sections: Section[],
): Chunk[] {
  const chunks: Chunk[] = [];
  for (const section of sections) {
    for (const piece of splitLong(section.body)) {
      const text = `Document: ${document}\nSection: ${section.heading}\n\n${piece}`;
      chunks.push({
        id: `${contextId}/${file}#${chunks.length}`,
        contextId,
        file,
        document,
        section: section.heading,
        text,
        hash: sha1(text),
      });
    }
  }
  return chunks;
}

interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  materials: string;
  finish: string;
  price: number;
  features: string[];
  care: string;
  availability?: string;
}

/** Product catalogue: one chunk per product, plus an overview chunk listing every product and price. */
export function catalogSections(json: string): Section[] {
  const data = JSON.parse(json) as { currency: string; note?: string; products: Product[] };
  const symbol = data.currency === "GBP" ? "£" : `${data.currency} `;
  const overview = [
    data.note ?? "",
    "",
    "| ID | Product | Category | Material | Price | Availability |",
    "|---|---|---|---|---|---|",
    ...data.products.map(
      (p) =>
        `| ${p.id} | ${p.name} | ${p.category} | ${p.materials} | ${symbol}${p.price} | ${p.availability ?? "n/a"} |`,
    ),
  ].join("\n");

  return [
    { heading: "All products and prices", body: overview },
    ...data.products.map((p) => ({
      heading: `${p.category} › ${p.name}`,
      body: [
        `Product ID: ${p.id}`,
        `Name: ${p.name}`,
        `Category: ${p.category}`,
        `Price: ${symbol}${p.price}`,
        `Description: ${p.description}`,
        `Materials: ${p.materials}`,
        `Colour / finish: ${p.finish}`,
        `Features: ${p.features.join("; ")}`,
        `Care: ${p.care}`,
        `Availability: ${p.availability ?? "not specified"}`,
      ].join("\n"),
    })),
  ];
}

export function loadContextChunks(contextId: ContextId, baseDir = KNOWLEDGE_DIR): Chunk[] {
  const dir = path.join(baseDir, contextId);
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".md") || f.endsWith(".json"))
    .sort();

  return files.flatMap((file) => {
    const raw = readFileSync(path.join(dir, file), "utf8");
    if (file.endsWith(".json")) {
      return makeChunks(contextId, file, "Product Catalog", catalogSections(raw));
    }
    const { title, sections } = splitMarkdown(raw);
    return makeChunks(contextId, file, title ?? titleFromFile(file), sections);
  });
}
