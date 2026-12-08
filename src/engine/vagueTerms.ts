// Vague-word list (module 5) — pure code, no AI.
// Each term says which decisions it makes unclear. A "Confirmed" item is only
// downgraded when its quote contains a vague term that affects that decision
// (so "quick booking feature" does not make Features unclear, but "ASAP" makes
// the Deadline unclear).

import type { DecisionKey, TextSource, VagueFlag } from "@/lib/types";

export type VagueKind = "time" | "style" | "amount" | "quality" | "money";

export interface VagueTerm {
  term: string; // shown to the user
  kind: VagueKind; // picks the right follow-up question
  pattern: string; // regex source, matched case-insensitively on word boundaries
  affects: DecisionKey[];
  reason: string; // why it creates scope risk (Vague-Word Inspector)
}

const TIME: DecisionKey[] = ["deadline"];
const STYLE: DecisionKey[] = ["constraints"];
const AMOUNT: DecisionKey[] = ["pages", "features", "contentNeeded", "deliverables"];
const QUALITY: DecisionKey[] = ["constraints", "definitionOfDone"];
const MONEY: DecisionKey[] = ["constraints"];
// Hedges ("maybe 25,000") mean the client hasn't decided, whatever the topic.
const HEDGE: DecisionKey[] = ["deliverables", "pages", "features", "contentNeeded", "contentOwner", "deadline", "definitionOfDone", "constraints", "responsibilities"];
const KIND_OF = new Map<DecisionKey[], VagueKind>();
KIND_OF.set(TIME, "time").set(STYLE, "style").set(AMOUNT, "amount").set(QUALITY, "quality").set(MONEY, "money").set(HEDGE, "amount");

const t = (term: string, affects: DecisionKey[], reason: string, pattern?: string): VagueTerm => ({
  term,
  kind: KIND_OF.get(affects) ?? "style",
  pattern: pattern ?? term.replace(/[-\s]+/g, "[-\\s]+"),
  affects,
  reason,
});

export const VAGUE_TERMS: VagueTerm[] = [
  // Time
  t("ASAP", TIME, "No date to plan or price against.", "a\\.?s\\.?a\\.?p\\.?"),
  t("as soon as possible", TIME, "No date to plan or price against."),
  t("quickly", TIME, "\"Quickly\" means days to one person and weeks to another."),
  t("quick", TIME, "\"Quick\" gives no actual timeframe."),
  t("soon", TIME, "\"Soon\" is not a date."),
  t("urgent", TIME, "Urgent, but by when exactly?", "urgent(ly)?"),
  t("sometime", TIME, "An open-ended time, not a deadline."),
  t("whenever", TIME, "No deadline at all."),
  t("next week", TIME, "Which day next week?"),
  t("next Friday", TIME, "People disagree on which day \"next Friday\" means (this coming one or the one after). Confirm the calendar date.", "next\\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)"),
  t("next month", TIME, "Which date next month?"),
  t("end of the month", TIME, "Which month, and is it a hard deadline?"),
  t("end of Q1", TIME, "Quarters end on different dates for different companies. Which calendar date?", "(end\\s+of\\s+)?q[1-4]\\b"),
  t("this quarter", TIME, "Which date in the quarter?", "(this|next)\\s+quarter"),
  t("jaldi", TIME, "Hindi for \"quickly\": no actual date.", "jaldi(\\s+se)?"),
  t("fast", TIME, "\"Fast\" could mean delivery speed or app speed; neither is measurable."),
  // Style and look
  t("modern", STYLE, "Means different things to different people; needs an example."),
  t("simple", STYLE, "Could mean fewer pages, fewer features, or a plain design."),
  t("clean", STYLE, "A style word with no shared definition; ask for a reference."),
  t("minimal", STYLE, "How minimal? A reference site or mood board removes the guesswork.", "minimal(ist(ic)?)?"),
  t("fresh", STYLE, "A feeling, not a specification."),
  t("sleek", STYLE, "A feeling, not a specification."),
  t("stylish", STYLE, "A feeling, not a specification."),
  t("trendy", STYLE, "Trends change; ask for examples."),
  t("eye-catching", STYLE, "Subjective; ask what they want people to notice."),
  t("attractive", STYLE, "Subjective; ask for examples they like."),
  t("beautiful", STYLE, "Subjective; ask for examples they like."),
  t("nice", STYLE, "Subjective; ask for examples they like."),
  t("professional", STYLE, "Every client means something different by \"professional\"."),
  t("premium", STYLE, "Premium in look, price or features?"),
  t("unique", STYLE, "Unique in what way?"),
  // Amount and scope
  t("few", AMOUNT, "No number: \"a few\" could be 3 or 8."),
  t("some", AMOUNT, "No number or list."),
  t("several", AMOUNT, "No number or list."),
  t("a couple of", AMOUNT, "Usually 2, but often more in practice."),
  t("basic", AMOUNT, "Which items count as \"basic\"?"),
  t("the basics", AMOUNT, "Which features count as \"the basics\"?"),
  t("platform", AMOUNT, "\"Platform\" could mean a website, an app, or a dashboard."),
  t("etc", AMOUNT, "\"Etc.\" hides unlisted items that will be expected later.", "etc\\.?|and so on"),
  t("standard", AMOUNT, "Standard by whose definition?"),
  t("everything", AMOUNT, "Unbounded scope."),
  // Quality and done
  t("user-friendly", QUALITY, "Not measurable; ask what users must be able to do easily."),
  t("easy to use", QUALITY, "Not measurable; ask what users must be able to do easily."),
  t("intuitive", QUALITY, "Not measurable without a user or task in mind."),
  t("high quality", QUALITY, "Quality needs agreed criteria."),
  t("perfect", QUALITY, "Can never be signed off without agreed criteria."),
  t("seamless", QUALITY, "Not measurable."),
  t("scalable", QUALITY, "Scalable to how many users?"),
  t("robust", QUALITY, "Not measurable without criteria."),
  // Hedges
  t("maybe", HEDGE, "A hedge: the client hasn't decided yet."),
  t("probably", HEDGE, "A hedge: the client hasn't decided yet."),
  t("or so", HEDGE, "An approximate amount with no upper limit."),
  // Money
  t("cheap", MONEY, "No amount given."),
  t("affordable", MONEY, "No amount given."),
  t("reasonable", MONEY, "No amount given."),
  t("flexible", MONEY, "Flexible budget or flexible scope? Neither is a number."),
];

const ALL_PATTERN = new RegExp(
  VAGUE_TERMS.map((v, i) => `(?<v${i}>\\b(?:${v.pattern})\\b)`).join("|"),
  "gi",
);

export interface VagueMatch {
  term: VagueTerm;
  start: number;
  end: number;
}

/** Finds every vague term in the text (longest match wins, no overlaps). */
export function matchVagueTerms(text: string): VagueMatch[] {
  const matches: VagueMatch[] = [];
  for (const m of text.matchAll(ALL_PATTERN)) {
    const groups = m.groups ?? {};
    const i = VAGUE_TERMS.findIndex((_, idx) => groups[`v${idx}`] !== undefined);
    if (i === -1 || m.index === undefined) continue;
    matches.push({ term: VAGUE_TERMS[i], start: m.index, end: m.index + m[0].length });
  }
  return matches;
}

/** Vague flags for the whole request or reply. questionId is filled in later. */
export function findVagueTerms(text: string, source: TextSource): VagueFlag[] {
  return matchVagueTerms(text).map((m) => ({
    term: text.slice(m.start, m.end),
    source,
    start: m.start,
    end: m.end,
    aiSuggested: false,
    reason: m.term.reason,
    questionId: null,
  }));
}

/** Vague terms inside one quote that matter for this decision. */
export function vagueTermsFor(quoteText: string, key: DecisionKey): string[] {
  return matchVagueTerms(quoteText)
    .filter((m) => m.term.affects.includes(key))
    .map((m) => quoteText.slice(m.start, m.end));
}

/** All vague words of the given kinds in the text, with positions. */
export function matchVagueTermsOfKinds(text: string, kinds: VagueKind[]): VagueMatch[] {
  return matchVagueTerms(text).filter((m) => kinds.includes(m.term.kind));
}

/** The kind of vague word (time, style, amount, quality, money), or null. */
export function vagueKindOf(termText: string): VagueKind | null {
  return matchVagueTerms(termText)[0]?.term.kind ?? null;
}

/** The decision a vague term mainly affects (used to link it to a question). */
export function primaryDecisionFor(termText: string): DecisionKey | null {
  const m = matchVagueTerms(termText)[0];
  return m ? m.term.affects[0] : null;
}
