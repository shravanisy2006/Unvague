// POST /api/analyze (module 1)
//   { mode: "request", request }                 -> { ok, mode, analysis, fromSample }
//   { mode: "reply", request, reply, analysis }   -> { ok, mode, updates, fromSample }
//   errors                                       -> { ok: false, error, retryable }
//
// Privacy rules: nothing is stored, and the pasted text is never logged.

import { AnalyzeRequestSchema, type AnalyzeResponse } from "@/lib/types";
import { assembleAnalysis } from "@/engine/analysis";
import { resolveReply } from "@/engine/replyResolver";
import { AiError, aiConfigured, generateAiOutput } from "@/engine/gemini";
import { REPLY_SYSTEM, REQUEST_SYSTEM, REQUEST_SYSTEM_CHAT, replyPrompt, requestPrompt } from "@/engine/prompt";
import { cafeSample, sampleReplyUpdates, sampleReview } from "@/data/sampleReview";
import { sameWording } from "@/engine/verifyQuotes";
import { sampleChatClient, sampleChatReview } from "@/data/sampleChat";

export const maxDuration = 60; // seconds (Vercel Hobby allows up to 60)

// --- Simple per-visitor rate limit (best effort; resets when the server restarts) ---
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 12;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory small
  return recent.length > MAX_PER_WINDOW;
}

function json(body: AnalyzeResponse, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return json({ ok: false, error: "Too many requests. Please wait a minute and try again.", retryable: true }, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "The request was not valid JSON.", retryable: false }, 400);
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input.", retryable: false }, 400);
  }
  const input = parsed.data;

  // The café demo always works, even without an AI key or during an outage.
  const isCafe = sameWording(input.request, cafeSample.request);
  const isCafeReply = input.mode === "reply" && isCafe && sameWording(input.reply, cafeSample.reply!);

  // The sample WhatsApp chat has a stored review too (same rules as the café).
  const isSampleChat = input.mode === "request" && input.chat === true && sameWording(input.request, sampleChatClient.text);

  try {
    if (input.mode === "request") {
      if (isSampleChat && !aiConfigured()) {
        return json({ ok: true, mode: "request", analysis: sampleChatReview, fromSample: true });
      }
      if (isCafe && !aiConfigured()) {
        return json({ ok: true, mode: "request", analysis: sampleReview, fromSample: true });
      }
      const ai = await generateAiOutput(input.chat ? REQUEST_SYSTEM_CHAT : REQUEST_SYSTEM, requestPrompt(input.request));
      return json({ ok: true, mode: "request", analysis: assembleAnalysis(input.request, ai), fromSample: false });
    }

    if (isCafeReply && !aiConfigured()) {
      return json({ ok: true, mode: "reply", updates: sampleReplyUpdates, fromSample: true });
    }
    const current = input.analysis.decisions;
    const ai = await generateAiOutput(REPLY_SYSTEM, replyPrompt(input.request, input.reply, current));
    return json({ ok: true, mode: "reply", updates: resolveReply(current, input.reply, ai), fromSample: false });
  } catch (err) {
    const aiErr = err instanceof AiError ? err : new AiError("Something went wrong. Please try again.", true);
    // Only the samples have stored, pre-verified results. We never fake an analysis.
    if (isSampleChat && aiErr.retryable) {
      return json({ ok: true, mode: "request", analysis: sampleChatReview, fromSample: true });
    }
    if (isCafe && aiErr.retryable) {
      return input.mode === "request"
        ? json({ ok: true, mode: "request", analysis: sampleReview, fromSample: true })
        : isCafeReply
          ? json({ ok: true, mode: "reply", updates: sampleReplyUpdates, fromSample: true })
          : json({ ok: false, error: aiErr.message, retryable: true }, 503);
    }
    console.error("analyze failed:", aiErr.message); // message only, never the pasted text
    return json({ ok: false, error: aiErr.message, retryable: aiErr.retryable }, aiErr.retryable ? 503 : 500);
  }
}
