// Shared data shape for Unvague (module 0b).
// Both the backend (AI + checks) and the frontend (screens) use these types.
// Zod schemas give us TypeScript types AND runtime checks from one definition.

import { z } from "zod";
import type { BusinessType, BusinessTypeResult, ChangeFlag, ClientChatText, SectionCheck } from "@/types/briefready";

// ---------------------------------------------------------------------------
// The 9 decisions every request is checked against (from the problem statement)
// ---------------------------------------------------------------------------
export const DECISION_KEYS = [
  "deliverables",
  "pages",
  "features",
  "contentNeeded",
  "contentOwner",
  "deadline",
  "definitionOfDone",
  "constraints",
  "responsibilities",
] as const;

export const DecisionKeySchema = z.enum(DECISION_KEYS);
export type DecisionKey = z.infer<typeof DecisionKeySchema>;

// Confirmed / Unclear / Missing come from the problem statement.
// Conflict is added by our code when two sources disagree (never by the AI).
export const StatusSchema = z.enum(["confirmed", "unclear", "missing", "conflict"]);
export type Status = z.infer<typeof StatusSchema>;

// Which text a quote was taken from.
export const TextSourceSchema = z.enum(["request", "reply"]);
export type TextSource = z.infer<typeof TextSourceSchema>;

// Who settled a decision: the client's request, the client's reply, or the user.
export const ConfirmedBySchema = z.enum(["request", "reply", "user"]);
export type ConfirmedBy = z.infer<typeof ConfirmedBySchema>;

// ---------------------------------------------------------------------------
// A quote that our code has FOUND in the original text (with its position)
// ---------------------------------------------------------------------------
export const QuoteSchema = z.object({
  text: z.string(),
  source: TextSourceSchema,
  start: z.number().int().nonnegative(), // character position where it starts
  end: z.number().int().nonnegative(), // character position where it ends
});
export type Quote = z.infer<typeof QuoteSchema>;

// ---------------------------------------------------------------------------
// One reviewed decision, as shown on screen
// ---------------------------------------------------------------------------
export const DecisionItemSchema = z.object({
  key: DecisionKeySchema,
  status: StatusSchema,
  confirmedBy: ConfirmedBySchema.nullable(), // only set when status is "confirmed"
  quote: QuoteSchema.nullable(), // required for confirmed/unclear from client text; null for missing
  conflictQuote: QuoteSchema.nullable(), // the other side of a conflict
  note: z.string(), // short explanation shown to the user
  userValue: z.string().nullable(), // what the user typed ("Confirmed by you")
  vagueTerms: z.array(z.string()), // vague words found in this item's quote
  // false only for Pages or Features when they clearly don't fit the job
  // (e.g. a logo has no pages). Not counted in the score; no question asked.
  applies: z.boolean(),
  // Deadline only: an event named next to the date ("webinar on 20 Feb"), which
  // may be the day of the event rather than the day the work is due.
  eventWord: z.string().nullable().optional(),
  // Round 3: every verified quote for this decision (the main one first), max 3.
  // Absent in older stored reviews; use allQuotes() to read it.
  quotes: z.array(QuoteSchema).optional(),
});
export type DecisionItem = z.infer<typeof DecisionItemSchema>;

// ---------------------------------------------------------------------------
// A vague word highlighted in the request or reply
// ---------------------------------------------------------------------------
export const VagueFlagSchema = z.object({
  term: z.string(),
  source: TextSourceSchema,
  start: z.number().int().nonnegative(),
  end: z.number().int().nonnegative(),
  aiSuggested: z.boolean(), // true = found by AI, not by our fixed list
  reason: z.string(), // why it creates scope risk (Vague-Word Inspector)
  questionId: z.string().nullable(), // the question that resolves it
});
export type VagueFlag = z.infer<typeof VagueFlagSchema>;

// ---------------------------------------------------------------------------
// A question for the client (fixed id so a reply can refer to it later)
// ---------------------------------------------------------------------------
export const ClientQuestionSchema = z.object({
  id: z.string(), // e.g. "q-deadline"
  decision: DecisionKeySchema,
  text: z.string(),
});
export type ClientQuestion = z.infer<typeof ClientQuestionSchema>;

// Something new the client asked for in their reply ("also add a blog")
export const ScopeChangeSchema = z.object({
  quote: QuoteSchema,
  note: z.string(),
});
export type ScopeChange = z.infer<typeof ScopeChangeSchema>;

// ---------------------------------------------------------------------------
// Guardrail log: every AI claim our code blocked or lowered (the "no-guess" proof)
// ---------------------------------------------------------------------------
export const GuardrailEventSchema = z.object({
  key: DecisionKeySchema.nullable(),
  kind: z.enum([
    "quoteNotFound",
    "wrongSource",
    "vagueDowngrade",
    "mixedConstraints",
    "vagueWordNotFound",
    "quoteTooShort",
    "eventDate",
    "changedLater",
    "contentNotNamed",
    "constraintNotNamed",
  ]),
  aiClaim: z.string().nullable(), // what the AI said (its quote or word)
  message: z.string(), // plain-English explanation for the user
});
export type GuardrailEvent = z.infer<typeof GuardrailEventSchema>;

// ---------------------------------------------------------------------------
// The full review returned by /api/analyze and held in the browser
// ---------------------------------------------------------------------------
export const AnalysisSchema = z.object({
  request: z.string(),
  reply: z.string().nullable(),
  decisions: z.array(DecisionItemSchema).length(9),
  vagueFlags: z.array(VagueFlagSchema),
  questions: z.array(ClientQuestionSchema), // already ranked, max 7
  scopeChanges: z.array(ScopeChangeSchema),
  guardrailLog: z.array(GuardrailEventSchema).default([]),
});
export type Analysis = z.infer<typeof AnalysisSchema>;

// ---------------------------------------------------------------------------
// What the AI must return (module 2). Our code then verifies it (modules 3–6).
// The AI never sets "conflict", positions, or "confirmed by user".
// ---------------------------------------------------------------------------
export const AiDecisionSchema = z.object({
  key: DecisionKeySchema,
  status: z.enum(["confirmed", "unclear", "missing"]),
  quote: z.string().nullable(), // exact words copied from the text, or null
  source: TextSourceSchema.nullable(),
  note: z.string(),
  // The AI may say Pages/Features don't apply. Code only accepts this for those two.
  applies: z.boolean().optional(),
  // Round 3 (chats): up to 2 more exact phrases backing the same decision.
  moreQuotes: z.array(z.string()).max(4).optional(),
  // Round 3 (chats): an earlier phrase that the later "quote" changes.
  earlierQuote: z.string().nullable().optional(),
});

export const AiOutputSchema = z.object({
  // Usually 9 items. Missing or duplicate keys are repaired by the guardrails.
  decisions: z.array(AiDecisionSchema).min(1).max(12),
  extraVagueTerms: z.array(z.string()), // shown as "AI-suggested"
  newScope: z.array(z.object({ quote: z.string(), note: z.string() })), // reply pass only
});
export type AiOutput = z.infer<typeof AiOutputSchema>;

// ---------------------------------------------------------------------------
// What the browser sends to /api/analyze
// ---------------------------------------------------------------------------
const RequestTextSchema = z
  .string()
  .trim()
  .min(1, "Paste a request first")
  .max(12000, "Request is too long (max 12,000 characters)");

export const AnalyzeRequestSchema = z.discriminatedUnion("mode", [
  // Step 1: analyse a new request
  z.object({ mode: z.literal("request"), request: RequestTextSchema, chat: z.boolean().optional() }),
  // Step 3: analyse the client's reply against the current review
  z.object({
    mode: z.literal("reply"),
    request: RequestTextSchema,
    reply: z
      .string()
      .trim()
      .min(1, "Paste the client's reply first")
      .max(12000, "Reply is too long (max 12,000 characters)"),
    analysis: AnalysisSchema,
  }),
]);
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

// ===========================================================================
// SHARED CONTRACT between Person A (engine) and Person B (screens)
// ===========================================================================

// Lifecycle phase used to group the checklist.
export type Phase = "before" | "during" | "handoff";

// One brief field per decision. value === null is shown as "To be confirmed".
export interface BriefField {
  key: DecisionKey;
  label: string;
  applies: boolean; // false = show "Not applicable" (with an option to include it)
  value: string | null;
  basis: ConfirmedBy | null; // request | reply | user — drives the badge
  edited: boolean; // true once the user typed their own text
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
  decision: DecisionKey | null;
  phase: Phase;
  blocked: boolean; // true while its decision is not confirmed
}

// One proposed change from the client's reply. Nothing applies until accepted.
export type ReplyUpdateKind = "answered" | "stillVague" | "conflict" | "newScope";

export interface ReplyUpdate {
  id: string;
  key: DecisionKey | null; // null for newScope
  kind: ReplyUpdateKind;
  quote: Quote; // always from the reply, verified by code
  note: string;
  previous: DecisionItem | null; // what the review said before the reply
  accepted: boolean | null; // null = waiting for the user
}

export interface Readiness {
  confirmed: number; // how many of the decisions that apply are confirmed
  total: number; // how many decisions apply (9, or fewer if Pages/Features don't apply)
  weighted: number; // 0–100: confirmed weights ÷ weights of decisions that apply
}

// One applied client reply: what changed, what is still open, how the score moved.
export interface ReplyChange {
  key: DecisionKey | null; // null for a scope change
  label: string;
  kind: ReplyUpdateKind;
  from: string; // e.g. "To be confirmed (Unclear)"
  to: string; // e.g. "Confirmed from client reply"
  quote: Quote;
}
export interface ReplyRound {
  round: number; // 1, 2, ...
  changes: ReplyChange[];
  stillOpen: DecisionKey[]; // still To be confirmed after this round
  scoreBefore: Readiness;
  scoreAfter: Readiness;
}

// Everything the screen holds. Lives in browser memory only.
// Build it with createWorkspace() and change it only with the functions in
// src/engine/workspace.ts, so derived parts (brief, checklist, questions,
// score) always stay in sync.
export interface Workspace {
  analysis: Analysis; // what the client's own words say (request + accepted reply)
  userAnswers: Partial<Record<DecisionKey, string>>; // "Confirmed by you"
  appliesOverrides: Partial<Record<DecisionKey, boolean>>; // user's "include it / not needed"
  questionEdits: Record<string, string>; // question id -> user's wording
  decisions: DecisionItem[]; // analysis + user answers (what the screen shows)
  brief: BriefField[];
  checklist: ChecklistItem[];
  questions: ClientQuestion[];
  readiness: Readiness;
  pendingReply: ReplyUpdate[];
  changeLog: ReplyRound[]; // one entry per applied client reply
  // Round 3 — business-type templates (Improvement 3)
  businessOverride: BusinessType | null; // the user's choice; null = use the detected type
  sectionDecisions: Partial<Record<string, "included" | "skipped">>; // user's choice per must-have section
  business: BusinessTypeResult;
  sections: SectionCheck[]; // empty when the job has no pages (e.g. a logo)
  businessQuestions: ClientQuestion[]; // extra questions for this business type, max 3
  // Round 3 — chat import (Improvement 1). null for a single pasted message.
  chat: ClientChatText | null;
  changeFlags: ChangeFlag[]; // later client messages that change earlier ones
}

// API responses from POST /api/analyze
export type AnalyzeResponse =
  | { ok: true; mode: "request"; analysis: Analysis; fromSample: boolean }
  | { ok: true; mode: "reply"; updates: ReplyUpdate[]; fromSample: boolean }
  | { ok: false; error: string; retryable: boolean };
