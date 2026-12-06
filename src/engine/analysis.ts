// Assembles a full Analysis from the AI's suggestions — pure code.
// Used by the API route after the Gemini call, and by the sample data.

import type { AiOutput, Analysis, DecisionItem, GuardrailEvent, VagueFlag } from "@/lib/types";
import { applyGuardrails, applyMixedConstraintsRule } from "./guardrails";
import { buildQuestions, questionId } from "./questions";
import { findVagueTerms, primaryDecisionFor } from "./vagueTerms";
import { verifyQuote } from "./verifyQuotes";

/** Vague flags from our fixed list, plus AI-suggested extras that really appear in the text. */
export function buildVagueFlags(
  text: string,
  source: "request" | "reply",
  aiExtras: string[],
  decisions: DecisionItem[],
  events: GuardrailEvent[] = [],
): VagueFlag[] {
  const flags = findVagueTerms(text, source);
  for (const extra of aiExtras) {
    const q = verifyQuote(text, extra, source);
    if (!q) {
      events.push({
        key: null,
        kind: "vagueWordNotFound",
        aiClaim: extra,
        message: `The AI suggested "${extra}" as a vague word, but it is not in the text. Ignored.`,
      });
      continue;
    }
    if (flags.some((f) => f.start < q.end && q.start < f.end)) continue; // already flagged
    flags.push({
      term: q.text,
      source,
      start: q.start,
      end: q.end,
      aiSuggested: true,
      reason: "Flagged by the AI as vague. Check whether it needs clarifying.",
      questionId: null,
    });
  }
  return linkFlagsToQuestions(flags, decisions).sort((a, b) => a.start - b.start);
}

/** Points each vague word at the question that resolves it (only if that question is in the list). */
export function linkFlagsToQuestions(flags: VagueFlag[], decisions: DecisionItem[]): VagueFlag[] {
  const asked = new Set(buildQuestions(decisions).map((q) => q.decision));
  return flags.map((f) => {
    // Prefer the decision whose quote contains this word.
    const holder = decisions.find(
      (d) => d.quote && d.quote.source === f.source && d.quote.start <= f.start && f.end <= d.quote.end,
    );
    const key = holder?.key ?? primaryDecisionFor(f.term);
    return { ...f, questionId: key && asked.has(key) ? questionId(key) : null };
  });
}

export function assembleAnalysis(request: string, ai: AiOutput): Analysis {
  const guardrailLog: GuardrailEvent[] = [];
  const decisions = applyMixedConstraintsRule(
    applyGuardrails(ai, { request, reply: null }, ["request"], guardrailLog),
    request,
    guardrailLog,
  );
  return {
    request,
    reply: null,
    decisions,
    vagueFlags: buildVagueFlags(request, "request", ai.extraVagueTerms, decisions, guardrailLog),
    questions: buildQuestions(decisions),
    scopeChanges: [],
    guardrailLog,
  };
}
