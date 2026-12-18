import type { Content } from "@google/genai";
import { getGenerationModel, LIMITS } from "@/lib/config";
import { buildRetrievalQuery, validateChatRequest } from "@/lib/chat-validation";
import { toPublicError } from "@/lib/errors";
import { getGemini } from "@/lib/gemini";
import { rateLimit } from "@/lib/rate-limit";
import { buildGroundedMessage, getSystemPrompt } from "@/lib/rag/prompts";
import { retrieve, toSources } from "@/lib/rag/retrieval";
import type { StreamEvent } from "@/types/chat";

export const maxDuration = 60;

function jsonError(status: number, message: string, code = "bad_request", headers?: HeadersInit) {
  return Response.json({ error: message, code }, { status, headers });
}

export async function POST(request: Request) {
  // 1. Basic abuse protection.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(ip);
  if (!limit.ok) {
    return jsonError(429, "Too many messages. Please wait a moment.", "rate_limited", {
      "Retry-After": String(limit.retryAfter),
    });
  }

  // 2. Parse + validate (size-limited).
  const raw = await request.text();
  if (raw.length > LIMITS.maxBodyBytes) return jsonError(413, "Request too large");
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return jsonError(400, "Invalid JSON");
  }
  const parsed = validateChatRequest(body);
  if (!parsed.ok) return jsonError(400, parsed.error);
  const req = parsed.data;

  // Cancelled by the client (Stop button / navigation) or by timeout.
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(LIMITS.generationTimeoutMs)]);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: StreamEvent) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          /* stream already closed */
        }
      };

      try {
        // 3. RAG: only within the requested context's own index.
        const { chunks, mode } = await retrieve(req.contextId, buildRetrievalQuery(req), signal);
        send({ type: "meta", sources: toSources(chunks), retrieval: mode });

        // 4. Build the conversation for Gemini. The system prompt is chosen server-side only.
        const contents: Content[] = [
          ...req.history.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          })),
          { role: "user", parts: [{ text: buildGroundedMessage(req.message, chunks) }] },
        ];

        // 5. Stream the generation.
        const response = await getGemini().models.generateContentStream({
          model: getGenerationModel(),
          contents,
          config: {
            systemInstruction: getSystemPrompt(req.contextId),
            maxOutputTokens: 1500,
            abortSignal: signal,
          },
        });

        let produced = false;
        for await (const chunk of response) {
          if (signal.aborted) break;
          const text = chunk.text;
          if (text) {
            produced = true;
            send({ type: "text", text });
          }
        }
        if (!produced && !signal.aborted) {
          send({ type: "error", code: "blocked", message: "No answer could be generated for this message. Try rephrasing it." });
        }
        send({ type: "done" });
      } catch (err) {
        if (request.signal.aborted) {
          // User pressed Stop: nothing to report.
        } else {
          const pub = signal.aborted ? toPublicError(Object.assign(new Error("timed out"), { name: "TimeoutError" })) : toPublicError(err);
          console.error("[api/chat]", pub.code, err);
          send({ type: "error", code: pub.code, message: pub.message });
        }
      } finally {
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
