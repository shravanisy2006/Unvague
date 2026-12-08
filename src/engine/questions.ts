// Question ranker (module 7) — pure code, no AI.
// One question per decision that is not confirmed, in a fixed priority order
// (what blocks work most comes first), at most 7.

import { DECISION_BY_KEY, DECISIONS } from "@/lib/decisions";
import type { ClientQuestion, DecisionItem, DecisionKey } from "@/lib/types";
import { vagueKindOf, type VagueKind } from "./vagueTerms";

const EVENT_DATE_QUESTION =
  'You mentioned "{quote}". Is that the date of the {event} itself, or the date you need the finished work by? When should we deliver?';

// For Constraints, the right question depends on what kind of word is vague.
const CONSTRAINT_QUESTION: Partial<Record<VagueKind, string>> = {
  money: 'You mentioned "{quote}". Could you share a budget range you\'re comfortable with?',
  quality: 'You mentioned "{quote}". What should people be able to do easily, so we can agree when it\'s met?',
};

export const MAX_QUESTIONS = 7;

export const questionId = (key: DecisionKey) => `q-${key}`;

/** The four must-haves before work can start (same as the Kickoff gate). */
const BLOCKING: DecisionKey[] = ["deliverables", "deadline", "contentOwner", "definitionOfDone"];
export const blocksStart = (key: DecisionKey): boolean => BLOCKING.includes(key);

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
    // A date next to an event ("webinar on 20 Feb") may be the event, not the due date.
    const eventDate = d.key === "deadline" && d.eventWord ? EVENT_DATE_QUESTION.replace("{event}", d.eventWord) : null;
    const template = (d.key === "constraints" && kind && CONSTRAINT_QUESTION[kind]) || eventDate || info.askUnclear;
    return template.replace("{quote}", shorten(d.quote.text));
  }
  return info.askMissing;
}

/**
 * Ranked questions, at most 7.
 * - Two decisions resting on the same quote get only one question (no repeats).
 * - When trimming to 7, questions about things the client never mentioned are
 *   dropped first; questions about things they said vaguely are kept.
 */
export function buildQuestions(decisions: DecisionItem[]): ClientQuestion[] {
  const byKey = new Map(decisions.map((d) => [d.key, d]));
  const usedQuotes = new Set<string>();
  const all: { q: ClientQuestion; mentioned: boolean }[] = [];
  // Questions that block the start of work (the Kickoff gate's must-haves) come
  // first, then the rest, each group in the usual priority order.
  const ranked = [...DECISIONS].sort(
    (a, b) => Number(!blocksStart(a.key)) - Number(!blocksStart(b.key)) || a.questionOrder - b.questionOrder,
  );
  for (const info of ranked) {
    const d = byKey.get(info.key);
    if (!d) continue;
    const text = questionFor(d);
    if (!text) continue;
    const quoteKey = d.quote ? `${d.quote.source}:${d.quote.start}:${d.quote.end}` : null;
    if (quoteKey && usedQuotes.has(quoteKey)) continue;
    if (quoteKey) usedQuotes.add(quoteKey);
    all.push({
      q: { id: questionId(info.key), decision: info.key, text },
      mentioned: d.quote !== null || blocksStart(info.key),
    });
  }
  while (all.length > MAX_QUESTIONS) {
    let drop = -1;
    for (let i = all.length - 1; i >= 0; i--) {
      if (!all[i].mentioned) {
        drop = i;
        break;
      }
    }
    all.splice(drop === -1 ? all.length - 1 : drop, 1);
  }
  return all.map((x) => x.q);
}
