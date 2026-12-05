// Shared data shape for Unvague (module 0b).
// Both the backend (AI + checks) and the frontend (screens) use these types.
// Zod schemas give us TypeScript types AND runtime checks from one definition.

import { z } from "zod";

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
// The full review returned by /api/analyze and held in the browser
// ---------------------------------------------------------------------------
export const AnalysisSchema = z.object({
  request: z.string(),
  reply: z.string().nullable(),
  decisions: z.array(DecisionItemSchema).length(9),
  vagueFlags: z.array(VagueFlagSchema),
  questions: z.array(ClientQuestionSchema), // already ranked, max 7
  scopeChanges: z.array(ScopeChangeSchema),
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
});

export const AiOutputSchema = z.object({
  decisions: z.array(AiDecisionSchema).length(9),
  extraVagueTerms: z.array(z.string()), // shown as "AI-suggested"
  newScope: z.array(z.object({ quote: z.string(), note: z.string() })), // reply pass only
});
export type AiOutput = z.infer<typeof AiOutputSchema>;

// ---------------------------------------------------------------------------
// What the browser sends to /api/analyze
// ---------------------------------------------------------------------------
export const AnalyzeRequestSchema = z.object({
  mode: z.enum(["request", "reply"]),
  request: z.string().trim().min(1, "Paste a request first").max(12000, "Request is too long"),
  reply: z.string().trim().max(12000, "Reply is too long").optional(),
});
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
