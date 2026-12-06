// Question ranker (module 7) — pure code, no AI.
// One question per decision that is not confirmed, in a fixed priority order
// (what blocks work most comes first), at most 7.

import { DECISION_BY_KEY, DECISIONS } from "@/lib/decisions";
import type { ClientQuestion, DecisionItem, DecisionKey } from "@/lib/types";
import { vagueKindOf, type VagueKind } from "./vagueTerms";

// For Constraints, the right question depends on what kind of word is vague.
const CONSTRAINT_QUESTION: Partial<Record<VagueKind, string>> = {
  money: 'You mentioned "{quote}". Could you share a budget range you\'re comfortable with?',
  quality: 'You mentioned "{quote}". What should people be able to do easily, so we can agree when it\'s met?',
};

export const MAX_QUESTIONS = 7;

export const questionId = (key: DecisionKey) => `q-${key}`;

function shorten(text: string, max = 60): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 20 ? cut.lastIndexOf(" ") : max)}…`;
}

export function questionFor(d: DecisionItem): string | null {
  const info = DECISION_BY_KEY[d.key];
  if (d.status === "confirmed" || !d.applies) return null;
  if (d.status === "conflict" && d.quote && d.conflictQuote) {
    return `Earlier you mentioned "${shorten(d.conflictQuote.text)}", and later "${shorten(d.quote.text)}". Which should we go with for ${info.label.toLowerCase()}?`;
  }
  if (d.status === "unclear" && d.quote) {
    // A constraint that talks about money always gets the budget question.
    const mentionsMoney = /budget|₹|\brs\.?\b|rupee|\binr\b|\$|\d/i.test(d.quote.text);
    const kind = mentionsMoney ? "money" : d.vagueTerms.length ? vagueKindOf(d.vagueTerms[0]) : null;
    const template = (d.key === "constraints" && kind && CONSTRAINT_QUESTION[kind]) || info.askUnclear;
    return template.replace("{quote}", shorten(d.quote.text));
  }
  return info.askMissing;
}

export function buildQuestions(decisions: DecisionItem[]): ClientQuestion[] {
  const byKey = new Map(decisions.map((d) => [d.key, d]));
  const out: ClientQuestion[] = [];
  for (const info of [...DECISIONS].sort((a, b) => a.questionOrder - b.questionOrder)) {
    const d = byKey.get(info.key);
    if (!d) continue;
    const text = questionFor(d);
    if (text) out.push({ id: questionId(info.key), decision: info.key, text });
    if (out.length === MAX_QUESTIONS) break;
  }
  return out;
}
