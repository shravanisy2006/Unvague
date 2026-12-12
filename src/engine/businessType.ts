// Business-type templates (Improvement 3) — pure code, no AI.
// 1. detectBusinessType: guess the client's business from their own words.
// 2. checkSections: which must-have sections the client mentioned.
// 3. businessQuestions: extra questions for this type, skipping what the client already said.

import { TEMPLATES } from "@/data/templates";
import type { ClientQuestion, DecisionItem, TextSource } from "@/lib/types";
import type {
  BusinessType,
  BusinessTypeResult,
  SectionCheck,
  SectionStatus,
  TemplateQuestion,
} from "@/types/briefready";

/** Business types the detector picks from, in tie-break order (most specific first). */
const DETECT_ORDER: BusinessType[] = ["campaign", "ecommerce", "cafe", "school", "service"];

export const MAX_BUSINESS_QUESTIONS = 3;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A word list entry as a regex: whole words, case-insensitive; "re:" entries are regex sources. */
export function patternFor(entry: string): RegExp {
  if (entry.startsWith("re:")) return new RegExp(entry.slice(3), "gi");
  return new RegExp(`(?<![\\p{L}\\p{N}_])${escape(entry)}(?![\\p{L}\\p{N}_])`, "giu");
}

export interface TextMatch {
  text: string;
  start: number;
  end: number;
}

/** First place where any entry matches, or null. */
export function findFirst(text: string, entries: string[]): TextMatch | null {
  let best: TextMatch | null = null;
  for (const entry of entries) {
    const re = patternFor(entry);
    re.lastIndex = 0;
    const m = re.exec(text);
    if (m && m[0].length > 0 && (!best || m.index < best.start)) {
      best = { text: m[0], start: m.index, end: m.index + m[0].length };
    }
  }
  return best;
}

/** Guess the business type from the client's words. "general" when nothing fits. */
export function detectBusinessType(text: string): BusinessTypeResult {
  let bestType: BusinessType = "general";
  let bestWords: string[] = [];
  for (const type of DETECT_ORDER) {
    const words = TEMPLATES[type].detectWords.filter((w) => findFirst(text, [w]) !== null);
    if (words.length > bestWords.length) {
      bestType = type;
      bestWords = words;
    }
  }
  return { type: bestType, source: "detected", matchedWords: bestWords };
}

/** Websites only: a logo or a single app feature has no pages, so no section check. */
export function templatesApply(decisions: DecisionItem[]): boolean {
  const pages = decisions.find((d) => d.key === "pages");
  return pages ? pages.applies : true;
}

interface ClientText {
  request: string;
  reply: string | null;
}

function locate(texts: ClientText, entries: string[]): { match: TextMatch; source: TextSource } | null {
  const inRequest = findFirst(texts.request, entries);
  if (inRequest) return { match: inRequest, source: "request" };
  const inReply = texts.reply ? findFirst(texts.reply, entries) : null;
  return inReply ? { match: inReply, source: "reply" } : null;
}

/** Which must-have sections the client mentioned. The user's own choices win. */
export function checkSections(
  type: BusinessType,
  texts: ClientText,
  decided: Partial<Record<string, "included" | "skipped">> = {},
): SectionCheck[] {
  return TEMPLATES[type].mustHaveSections.map((s) => {
    const found = locate(texts, s.aliases);
    const status: SectionStatus = decided[s.id] ?? (found ? "mentioned" : "notMentioned");
    return {
      sectionId: s.id,
      label: s.label,
      why: s.why,
      status,
      quote: found ? { text: found.match.text, source: found.source, start: found.match.start, end: found.match.end } : null,
    };
  });
}

/** The template questions the client has not already answered. */
export function openTemplateQuestions(type: BusinessType, texts: ClientText): TemplateQuestion[] {
  return TEMPLATES[type].questions.filter((q) => locate(texts, q.answeredBy) === null);
}

const listJoin = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

export const sectionsQuestionId = "b-sections";

/**
 * Extra questions for this business type, at most 3:
 * first one question about the must-have sections nobody mentioned, then the
 * type's own questions (those that block the start first).
 */
export function businessQuestions(type: BusinessType, texts: ClientText, sections: SectionCheck[]): ClientQuestion[] {
  if (type === "general") return [];
  const out: ClientQuestion[] = [];
  const missing = sections.filter((s) => s.status === "notMentioned").map((s) => s.label);
  if (missing.length > 0) {
    out.push({
      id: sectionsQuestionId,
      decision: "pages",
      text: `Most ${TEMPLATES[type].label.toLowerCase()} websites have ${listJoin(missing)}. You did not mention ${missing.length === 1 ? "it" : "these"}. Should we include ${missing.length === 1 ? "it" : "all of them"}, or leave any out?`,
    });
  }
  const open = openTemplateQuestions(type, texts).sort((a, b) => Number(b.blocksStart) - Number(a.blocksStart));
  for (const q of open) out.push({ id: `b-${q.id}`, decision: q.decisionKey, text: q.text });
  return out.slice(0, MAX_BUSINESS_QUESTIONS);
}

/** Options for each business question, for the client answer link (Improvement 2). */
export function optionsFor(questionId: string): string[] {
  if (questionId === sectionsQuestionId) return ["Include all", "Leave some out"];
  for (const t of Object.values(TEMPLATES)) {
    const q = t.questions.find((x) => `b-${x.id}` === questionId);
    if (q) return q.options;
  }
  return [];
}

export { TEMPLATES };
