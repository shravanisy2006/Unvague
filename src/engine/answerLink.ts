// Client answer link (Improvement 2) — pure code, runs in the browser.
//
// The top questions (max 5) are packed into the part of the link after "#".
// Browsers never send that part to a server, so nothing is stored anywhere.
// The client answers on /answer, presses "Copy my answers" and sends the text
// back. The freelancer pastes it into Step 4 (Client reply), where it goes
// through the SAME checks as any reply: nothing is trusted just because it came
// from the link. The link is not tamper-proof (there is no server signature), so
// it carries questions only, never results.

import { z } from "zod";
import { DECISION_BY_KEY } from "@/lib/decisions";
import { DecisionKeySchema, type ClientQuestion, type Workspace } from "@/lib/types";
import { ANSWER_LINK_LIMITS, BUSINESS_TYPES, type AnswerLinkPayload, type AnswerLinkQuestion } from "@/types/briefready";
import { blocksStart } from "./questions";
import { optionsFor, TEMPLATES } from "./businessType";

const PREFIX = "a1."; // format version 1 (compressed); "j1." = uncompressed fallback
const PLAIN_PREFIX = "j1.";

// Short picks for the core questions. Free text is always allowed as well.
const CORE_OPTIONS: Partial<Record<string, string[]>> = {
  deliverables: ["Live website", "Design files only", "Website + logo"],
  definitionOfDone: ["Live on my domain + 2 rounds of changes", "Design approval only", "Live + hosting + training"],
  contentOwner: ["I send all text and photos", "Please write the text", "We share it"],
  responsibilities: ["I approve everything", "My partner approves", "Both of us"],
};

const PayloadSchema = z.object({
  v: z.literal(1),
  business: z.enum(BUSINESS_TYPES),
  project: z.string().max(80),
  questions: z
    .array(
      z.object({
        id: z.string().max(40),
        key: DecisionKeySchema,
        text: z.string().min(1).max(400),
        options: z.array(z.string().max(80)).max(6),
      }),
    )
    .min(1)
    .max(ANSWER_LINK_LIMITS.maxQuestions),
  answers: z.record(z.string(), z.string().max(ANSWER_LINK_LIMITS.maxAnswerChars)).optional(),
});

// ---------------------------------------------------------------------------
// Choosing the questions
// ---------------------------------------------------------------------------

function optionsForQuestion(q: ClientQuestion, ws: Workspace): string[] {
  if (q.id.startsWith("b-")) return optionsFor(q.id);
  const d = ws.decisions.find((x) => x.key === q.decision);
  // A change between two messages: let the client pick one of their own two versions.
  if (d?.status === "conflict" && d.quote && d.conflictQuote) return [d.conflictQuote.text, d.quote.text];
  return CORE_OPTIONS[q.decision] ?? [];
}

/** The top questions for the link: blockers first, then business questions, then the rest. Max 5. */
export function pickLinkQuestions(ws: Workspace, max: number = ANSWER_LINK_LIMITS.maxQuestions): AnswerLinkQuestion[] {
  const core = ws.questions;
  const ordered = [
    ...core.filter((q) => blocksStart(q.decision)),
    ...ws.businessQuestions,
    ...core.filter((q) => !blocksStart(q.decision)),
  ];
  return ordered.slice(0, max).map((q) => ({
    id: q.id,
    key: q.decision,
    text: q.text,
    options: optionsForQuestion(q, ws).slice(0, 6),
  }));
}

export function buildPayload(ws: Workspace, max?: number): AnswerLinkPayload {
  const type = ws.business.type;
  const deliverable = type === "general" ? "Your project" : `Your ${TEMPLATES[type].label.toLowerCase()} project`;
  return { v: 1, business: type, project: deliverable.slice(0, 80), questions: pickLinkQuestions(ws, max) };
}

// ---------------------------------------------------------------------------
// Packing into the "#" part of a link
// ---------------------------------------------------------------------------

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function streamBytes(input: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const body = new Blob([input as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(body).arrayBuffer());
}

const canCompress = () => typeof CompressionStream !== "undefined" && typeof DecompressionStream !== "undefined";

/** The text after "#" for a payload (compressed when the browser can). */
export async function encodeAnswerLink(payload: AnswerLinkPayload): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(payload));
  if (!canCompress()) return PLAIN_PREFIX + toBase64Url(json);
  return PREFIX + toBase64Url(await streamBytes(json, new CompressionStream("deflate-raw")));
}

export type DecodeResult = { ok: true; payload: AnswerLinkPayload } | { ok: false; error: string };

/** Reads the text after "#". Never throws: a broken or edited link gives a plain error. */
export async function decodeAnswerLink(hash: string): Promise<DecodeResult> {
  const raw = hash.replace(/^#/, "").replace(/^a=/, "");
  const broken: DecodeResult = { ok: false, error: "This link is incomplete or was changed. Ask for a new link." };
  if (raw.length > ANSWER_LINK_LIMITS.maxHashChars + 10) return { ok: false, error: "This link is too long to read." };
  try {
    let bytes: Uint8Array;
    if (raw.startsWith(PREFIX)) {
      if (!canCompress()) return { ok: false, error: "This browser is too old to open the link. Try Chrome, Edge, Safari or Firefox." };
      bytes = await streamBytes(fromBase64Url(raw.slice(PREFIX.length)), new DecompressionStream("deflate-raw"));
    } else if (raw.startsWith(PLAIN_PREFIX)) {
      bytes = fromBase64Url(raw.slice(PLAIN_PREFIX.length));
    } else {
      return broken;
    }
    if (bytes.length > 20000) return broken;
    const parsed = PayloadSchema.safeParse(JSON.parse(new TextDecoder().decode(bytes)));
    return parsed.success ? { ok: true, payload: parsed.data as AnswerLinkPayload } : broken;
  } catch {
    return broken;
  }
}

/**
 * The full link to send the client. If it would be too long, fewer questions are
 * used (5, then 4, ...). `left` says how many questions did not fit.
 */
export async function createAnswerLink(
  ws: Workspace,
  origin: string,
): Promise<{ url: string; count: number; left: number } | null> {
  const wanted = pickLinkQuestions(ws).length;
  for (let n = wanted; n >= 1; n--) {
    const hash = await encodeAnswerLink(buildPayload(ws, n));
    if (hash.length + 2 <= ANSWER_LINK_LIMITS.maxHashChars) {
      return { url: `${origin}/answer#a=${hash}`, count: n, left: wanted - n };
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// The client's answers → reply text for Step 4
// ---------------------------------------------------------------------------

/** Trims each answer to the limit and drops empty ones (they stay To be confirmed). */
export function cleanAnswers(payload: AnswerLinkPayload, answers: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const q of payload.questions) {
    const a = (answers[q.id] ?? "").replace(/\s+/g, " ").trim().slice(0, ANSWER_LINK_LIMITS.maxAnswerChars);
    if (a) out[q.id] = a;
  }
  return out;
}

/**
 * Plain text the client sends back ("Copy my answers"). Each answer is on its own
 * line under its topic, so the reply check can quote the client's exact words.
 * Unanswered questions are simply left out, so they stay To be confirmed.
 */
export function answersToReplyText(payload: AnswerLinkPayload, answers: Record<string, string>): string {
  const clean = cleanAnswers(payload, answers);
  const lines = ["My answers:"];
  for (const q of payload.questions) {
    const a = clean[q.id];
    if (!a) continue;
    const label = q.id === "b-sections" ? "Sections" : DECISION_BY_KEY[q.key].label;
    lines.push(`${label}: ${a}`);
  }
  return lines.length === 1 ? "" : lines.join("\n");
}
