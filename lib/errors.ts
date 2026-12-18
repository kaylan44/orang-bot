import { ApiError } from "@google/genai";

export interface PublicError {
  code: "quota" | "unavailable" | "not_configured" | "timeout" | "blocked" | "internal";
  message: string;
  status: number;
}

/** Maps any error to a user-safe message (internal details are only logged server-side). */
export function toPublicError(err: unknown): PublicError {
  const status = err instanceof ApiError ? err.status : undefined;
  const msg = err instanceof Error ? err.message : String(err);

  if (/GEMINI_API_KEY is not configured/.test(msg)) {
    return { code: "not_configured", status: 503, message: "The AI service is not configured on this server (missing Gemini API key)." };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(msg)) {
    return { code: "quota", status: 429, message: "The demo has reached its Gemini API quota for now. Please try again in a few minutes." };
  }
  if (status === 500 || status === 502 || status === 503 || status === 504 || /UNAVAILABLE|overloaded/i.test(msg)) {
    return { code: "unavailable", status: 503, message: "The AI service is temporarily unavailable. Please try again shortly." };
  }
  if (err instanceof Error && (err.name === "TimeoutError" || /timed? ?out/i.test(msg))) {
    return { code: "timeout", status: 504, message: "The response took too long. Please try again." };
  }
  return { code: "internal", status: 500, message: "Something went wrong while generating the answer. Please try again." };
}
