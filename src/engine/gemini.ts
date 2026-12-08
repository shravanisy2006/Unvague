// Gemini client (module 2) — SERVER ONLY (needs the API key).
// Calls the Gemini REST API directly with fetch (no extra library).
// Privacy: the client's text is never logged; errors never include it.

import { AiOutputSchema, type AiOutput } from "@/lib/types";
import { AI_JSON_SCHEMA } from "./prompt";

export class AiError extends Error {
  constructor(
    message: string,
    public retryable: boolean,
    public rateLimited = false,
  ) {
    super(message);
  }
}

const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
// Each attempt gets a short timeout so a slow request format can be skipped,
// and the whole call stays inside Vercel's 60-second limit.
const attemptTimeoutMs = () => Number(process.env.GEMINI_ATTEMPT_TIMEOUT_MS ?? 15_000);
// If the main model has not answered by then, the backup model is asked too and
// the first good answer wins. Normal answers take 3 to 6 seconds.
const hedgeAfterMs = () => Number(process.env.GEMINI_HEDGE_MS ?? 7_000);
// Stays well inside Vercel's 60-second limit, leaving room for a cold start.
const TOTAL_BUDGET_MS = 40_000;
const MIN_ATTEMPT_MS = 6_000;

// Our task is careful extraction, not deep reasoning, so a low thinking level is
// faster. Not every API version accepts it, so variants without it follow.
const THINKING = { thinkingConfig: { thinkingLevel: "low" } };

const withSystem = (system: string, user: string) => ({
  systemInstruction: { parts: [{ text: system }] },
  contents: [{ role: "user", parts: [{ text: user }] }],
});
const inline = (system: string, user: string) => ({
  contents: [
    {
      role: "user",
      parts: [{ text: `${system}\n\nReturn only JSON matching this schema:\n${JSON.stringify(AI_JSON_SCHEMA)}\n\n${user}` }],
    },
  ],
});

// The Gemini API has changed how JSON output is requested over time, and
// projects can differ. We try these in order; a rejected (400) or slow
// (timeout) format is skipped and the working one is remembered.
// Order measured on Vercel (Dec 2026): plainJson+thinking ~10 s; jsonSchema ~15 s;
// responseFormat rejected ("application/json" not accepted there), so it goes last.
type Variant = { name: string; build: (system: string, user: string) => Record<string, unknown> };
const VARIANTS: Variant[] = [
  {
    name: "plainJson+thinking",
    build: (s, u) => ({ ...inline(s, u), generationConfig: { temperature: 0.1, ...THINKING, responseMimeType: "application/json" } }),
  },
  {
    name: "jsonSchema+thinking",
    build: (s, u) => ({
      ...withSystem(s, u),
      generationConfig: { temperature: 0.1, ...THINKING, responseMimeType: "application/json", responseJsonSchema: AI_JSON_SCHEMA },
    }),
  },
  {
    name: "plainJson",
    build: (s, u) => ({ ...inline(s, u), generationConfig: { temperature: 0.1, responseMimeType: "application/json" } }),
  },
  {
    name: "jsonSchema",
    build: (s, u) => ({
      ...withSystem(s, u),
      generationConfig: { temperature: 0.1, responseMimeType: "application/json", responseJsonSchema: AI_JSON_SCHEMA },
    }),
  },
  {
    name: "responseFormat+thinking",
    build: (s, u) => ({
      ...withSystem(s, u),
      generationConfig: { temperature: 0.1, ...THINKING, responseFormat: { text: { mimeType: "application/json", schema: AI_JSON_SCHEMA } } },
    }),
  },
  {
    name: "responseFormat",
    build: (s, u) => ({
      ...withSystem(s, u),
      generationConfig: { temperature: 0.1, responseFormat: { text: { mimeType: "application/json", schema: AI_JSON_SCHEMA } } },
    }),
  },
];
let workingVariant = 0; // remembered between requests on the same server

function config() {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model) {
    throw new AiError("The AI is not set up yet (GEMINI_API_KEY and GEMINI_MODEL are needed).", false);
  }
  return { key, model };
}

export function aiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_MODEL);
}

const TIMEOUT = -1; // status used for "this attempt took too long"

async function callOnce(
  body: Record<string, unknown>,
  model: string,
  variant: string,
  deadline: number,
): Promise<{ status: number; text: string | null }> {
  const { key } = config();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(1, Math.min(attemptTimeoutMs(), deadline - Date.now())));
  const started = Date.now();
  // Diagnostics only: model, format, timing, status and Google's own error text. Never the client's text.
  const log = (outcome: string) =>
    console.info(`gemini call: model=${model} format=${variant} outcome=${outcome} ms=${Date.now() - started}`);
  try {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      let reason = "";
      try {
        const err = (await res.json()) as { error?: { message?: string } };
        reason = (err.error?.message ?? "").slice(0, 200);
      } catch {
        // no readable error body
      }
      log(`status ${res.status}${reason ? ` reason="${reason}"` : ""}`);
      return { status: res.status, text: null };
    }
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    };
    const text =
      data.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? "").join("") ?? null;
    log("status 200");
    return { status: 200, text };
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      log("timeout");
      return { status: TIMEOUT, text: null };
    }
    log(`network error ${(err as Error).name}`);
    throw new AiError("Could not reach the AI service. Please try again.", true);
  } finally {
    clearTimeout(timer);
  }
}

function parse(text: string | null): AiOutput | null {
  if (!text) return null;
  try {
    const cleaned = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
    const result = AiOutputSchema.safeParse(JSON.parse(cleaned));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

/**
 * Asks Gemini for a structured reading of the text, within one time budget.
 * - A request format the API rejects (400) → the next format.
 * - Bad output → one more try, then the next format.
 * - Google overloaded (5xx) → one quick retry.
 * - With a backup model (GEMINI_FALLBACK_MODEL): if the main model fails with a
 *   retryable error, or has not answered after a few seconds, the backup model is
 *   asked as well and the first good answer is used. Free-tier limits and load are
 *   counted per model, so the backup is often fast when the main one is not.
 */
export async function generateAiOutput(system: string, user: string): Promise<AiOutput> {
  const { model } = config();
  const deadline = Date.now() + TOTAL_BUDGET_MS;
  const fallback = process.env.GEMINI_FALLBACK_MODEL;
  if (!fallback || fallback === model) {
    return generateWithModel(system, user, model, deadline, false);
  }

  return new Promise<AiOutput>((resolve, reject) => {
    let settled = false;
    let running = 0;
    let backupStarted = false;
    let firstError: unknown = null;

    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(hedgeTimer);
      fn();
    };
    const failIfIdle = () => {
      if (running === 0) finish(() => reject(firstError));
    };
    const run = (which: string, isMain: boolean) => {
      running += 1;
      generateWithModel(system, user, which, deadline, isMain).then(
        (out) => finish(() => resolve(out)),
        (err: unknown) => {
          running -= 1;
          firstError ??= err;
          const retryable = err instanceof AiError && err.retryable;
          if (isMain && retryable) startBackup();
          failIfIdle();
        },
      );
    };
    const startBackup = () => {
      if (backupStarted || settled || deadline - Date.now() < MIN_ATTEMPT_MS) return;
      backupStarted = true;
      run(fallback, false);
    };

    const hedgeTimer = setTimeout(startBackup, hedgeAfterMs());
    run(model, true);
  });
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateWithModel(
  system: string,
  user: string,
  model: string,
  deadline: number,
  handOverWhenSlow: boolean,
): Promise<AiOutput> {
  let badOutputRetries = 1;
  let serverErrorRetries = 1;
  let sawTimeout = false;
  // Start with the format that worked last time, then try the others in order.
  const order = [workingVariant, ...VARIANTS.map((_, i) => i).filter((i) => i !== workingVariant)];

  for (let n = 0; n < order.length; ) {
    if (deadline - Date.now() < MIN_ATTEMPT_MS / 2) break;
    const v = order[n];
    const { status, text } = await callOnce(VARIANTS[v].build(system, user), model, VARIANTS[v].name, deadline);

    if (status === TIMEOUT) {
      sawTimeout = true;
      // A slow main model is usually just busy: let the backup model take over.
      if (handOverWhenSlow) break;
      n += 1; // otherwise this format may be slow here; try the next one
      continue;
    }
    if (status === 400) {
      n += 1; // this format was rejected; try the next one
      continue;
    }
    if (status === 401 || status === 403) throw new AiError("The AI key was rejected. Check GEMINI_API_KEY.", false);
    if (status === 404) throw new AiError("The AI model was not found. Check GEMINI_MODEL.", false);
    if (status === 429) throw new AiError("The AI is busy right now (rate limit). Please try again in a minute.", true, true);
    if (status >= 500) {
      if (serverErrorRetries-- > 0 && deadline - Date.now() > MIN_ATTEMPT_MS) {
        await pause(800);
        continue; // Google is briefly overloaded; one quick retry
      }
      throw new AiError("The AI service is overloaded right now. Please try again in a minute.", true);
    }

    const output = parse(text);
    if (output) {
      workingVariant = v;
      return output;
    }
    if (badOutputRetries-- > 0) continue; // same format, one more try
    n += 1; // this format gives output we can't use; try the next one
  }
  if (sawTimeout || deadline - Date.now() < MIN_ATTEMPT_MS / 2) {
    throw new AiError("The AI took too long to answer. Please try again.", true);
  }
  throw new AiError("The AI service did not accept our request format.", false);
}
