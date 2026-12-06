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
const TIMEOUT_MS = 45_000;

// Our task is careful extraction, not deep reasoning, so a low thinking level is
// much faster. If a model or API version rejects this setting, the next variant
// (without it) is tried automatically.
const THINKING = { thinkingConfig: { thinkingLevel: "low" } };

// The Gemini API has changed how JSON output is requested over time.
// We try the current format first and fall back if the API rejects it.
type Variant = (system: string, user: string) => Record<string, unknown>;
const VARIANTS: Variant[] = [
  (system, user) => ({
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: {
      temperature: 0.1,
      ...THINKING,
      responseFormat: { text: { mimeType: "application/json", schema: AI_JSON_SCHEMA } },
    },
  }),
  (system, user) => ({
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: {
      temperature: 0.1,
      ...THINKING,
      responseMimeType: "application/json",
      responseJsonSchema: AI_JSON_SCHEMA,
    },
  }),
  (system, user) => ({
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: {
      temperature: 0.1,
      responseFormat: { text: { mimeType: "application/json", schema: AI_JSON_SCHEMA } },
    },
  }),
  (system, user) => ({
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: "application/json",
      responseJsonSchema: AI_JSON_SCHEMA,
    },
  }),
  (system, user) => ({
    contents: [{ role: "user", parts: [{ text: `${system}\n\nReturn only JSON matching this schema:\n${JSON.stringify(AI_JSON_SCHEMA)}\n\n${user}` }] }],
    generationConfig: { temperature: 0.1, responseMimeType: "application/json" },
  }),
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

async function callOnce(
  body: Record<string, unknown>,
  model: string,
): Promise<{ status: number; text: string | null }> {
  const { key } = config();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = Date.now();
  // Diagnostics only: model, timing and status. Never the client's text.
  const log = (outcome: string) =>
    console.info(`gemini call: model=${model} outcome=${outcome} ms=${Date.now() - started}`);
  try {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    log(`status ${res.status}`);
    if (!res.ok) return { status: res.status, text: null };
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? null;
    return { status: 200, text };
  } catch (err) {
    log((err as Error).name === "AbortError" ? "timeout" : `network error ${(err as Error).name}`);
    if ((err as Error).name === "AbortError") throw new AiError("The AI took too long to answer. Please try again.", true);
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
 * Asks Gemini for a structured reading of the text. Retries once on bad output.
 * If the main model hits its rate limit and GEMINI_FALLBACK_MODEL is set, tries
 * that model once (free-tier limits are counted per model).
 */
export async function generateAiOutput(system: string, user: string): Promise<AiOutput> {
  const { model } = config();
  try {
    return await generateWithModel(system, user, model);
  } catch (err) {
    const fallback = process.env.GEMINI_FALLBACK_MODEL;
    if (err instanceof AiError && err.rateLimited && fallback && fallback !== model) {
      return generateWithModel(system, user, fallback);
    }
    throw err;
  }
}

async function generateWithModel(system: string, user: string, model: string): Promise<AiOutput> {
  let badOutputRetries = 1;
  for (let v = workingVariant; v < VARIANTS.length; ) {
    const { status, text } = await callOnce(VARIANTS[v](system, user), model);

    if (status === 400) {
      v += 1; // this API version rejected the request format; try the next one
      continue;
    }
    if (status === 401 || status === 403) throw new AiError("The AI key was rejected. Check GEMINI_API_KEY.", false);
    if (status === 404) throw new AiError("The AI model was not found. Check GEMINI_MODEL.", false);
    if (status === 429) throw new AiError("The AI is busy right now (rate limit). Please try again in a minute.", true, true);
    if (status >= 500) throw new AiError("The AI service had a problem. Please try again.", true);

    const output = parse(text);
    if (output) {
      workingVariant = v;
      return output;
    }
    if (badOutputRetries-- > 0) continue; // same format, one more try
    throw new AiError("The AI returned an answer we could not check, so nothing is shown. Please try again.", true);
  }
  throw new AiError("The AI service did not accept our request format.", false);
}
