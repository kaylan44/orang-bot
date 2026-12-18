import type { ContextId } from "@/types/chat";

/** Public (client-safe) description of each assistant. Prompts live server-side in lib/rag/prompts.ts. */
export interface BusinessContext {
  id: ContextId;
  name: string;
  assistantName: string;
  kind: string;
  tagline: string;
  description: string;
  welcome: string;
  suggestions: string[];
  /** Tailwind-friendly accent hex colors. */
  accent: string;
  accentSoft: string;
}

export const CONTEXT_IDS: ContextId[] = ["andromeda", "luma-atelier"];

export const BUSINESS_CONTEXTS: Record<ContextId, BusinessContext> = {
  andromeda: {
    id: "andromeda",
    name: "Andromeda",
    assistantName: "Andromeda Restaurant Assistant",
    kind: "Italian restaurant · London",
    tagline: "Authentic Italian flavours in the heart of London",
    description: "Opening hours, menu & prices, dine-in, takeaway, delivery and demo table requests.",
    welcome:
      "Buongiorno! I'm the Andromeda assistant. Ask me about our menu, opening hours, services — or let me prepare a table request for you.",
    suggestions: [
      "What time do you open?",
      "What pizzas do you recommend?",
      "Do you have vegetarian options?",
      "Can I book a table for four this Saturday?",
    ],
    accent: "#C0563A",
    accentSoft: "#FBEDE8",
  },
  "luma-atelier": {
    id: "luma-atelier",
    name: "Luma Atelier",
    assistantName: "Luma Atelier Jewelry Assistant",
    kind: "Minimalist jewellery · online boutique",
    tagline: "Minimalist jewellery for every day",
    description: "Product advice by budget or style, comparisons, shipping, returns and jewellery care.",
    welcome:
      "Hello! I'm the Luma Atelier assistant. I can help you find a piece, compare products, or answer questions about shipping, returns and care.",
    suggestions: [
      "I'm looking for a necklace under £80. What do you recommend?",
      "What's the difference between the Aria and Maree rings?",
      "How long does delivery take to France?",
      "How should I clean a gold-plated necklace?",
    ],
    accent: "#8B75F5",
    accentSoft: "#F1EEFF",
  },
};

export function isContextId(value: unknown): value is ContextId {
  return typeof value === "string" && (CONTEXT_IDS as string[]).includes(value);
}
