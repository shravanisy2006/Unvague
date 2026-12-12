// Guardrails (modules 3, 5, 6) — pure code, no AI.
// Turns the AI's suggestions into decision items we can trust:
//   1. every one of the 9 decisions is present exactly once
//   2. confirmed/unclear items must carry a quote that really exists in the text
//   3. a quote from a source the AI was not allowed to use is rejected
//   4. "Confirmed" items that rest on a vague word become "Unclear"
//   5. only Pages/Features may be "Not applicable", and only if the client never mentioned them
//   6. a one-word quote ("Content") is too thin to confirm anything (except a deliverable: "website")
//   7. a date next to an event ("webinar on 20 Feb") is not a confirmed deadline
//   8. "Content needed" is only confirmed if the client names actual content (text, photos, menu…);
//      "Constraints" only if the quote states a limit (budget, platform, must/only/no…), else Missing
//   9. extra quotes (chats) must each be found in the text, else they are dropped
//  10. a later message that changes an earlier one makes the decision a Conflict,
//      but only if both phrases are found and the earlier one really comes first
// Code can only LOWER confidence here, never raise it.

import { DECISION_KEYS, type AiOutput, type DecisionItem, type GuardrailEvent, type Quote, type TextSource } from "@/lib/types";
import { DECISION_BY_KEY } from "@/lib/decisions";
import { verifyQuote } from "./verifyQuotes";
import { eventWordNear } from "./eventDates";
import { matchVagueTermsOfKinds, vagueTermsFor } from "./vagueTerms";

export interface SourceTexts {
  request: string;
  reply: string | null;
}

const QUOTE_NOT_FOUND =
  "The AI's supporting words could not be found in the text, so this is treated as not stated.";

const STATUS_WORD = { confirmed: "confirmed", unclear: "unclear" } as const;

// Signs that a quote states a real limit: a number or money, a platform or tool, a rule word,
// a language, a colour or brand rule. "Constraints" is only confirmed when one is quoted.
const CONSTRAINT_WORDS =
  /(\d|₹|\b(rs|inr|rupees?|lakh|lakhs|k|budget|cost|price|wordpress|shopify|wix|squarespace|webflow|android|iphone|ios|play store|app store|domain|hosting|server|upi|razorpay|paytm|cash on delivery|cod|must|only|no|not|never|without|don't|dont|avoid|should|has to|have to|need to|english|hindi|marathi|colou?rs?|black|white|red|blue|green|yellow|orange|pink|purple|brown|grey|gray|dark|light|font|brand|guidelines?|style guide|mobile|responsive|accessible|accessibility|seo|gst|legal|privacy)\b)/i;

// Words that name real content. "Content needed" is only confirmed when one of them is quoted.
const CONTENT_WORDS =
  /\b(text|texts|copy|copywriting|content|photo|photos|photograph|photographs|pictures?|pics?|images?|videos?|menu|menus|logo|logos|prices?|price list|product (data|details|list|descriptions?|photos)|descriptions?|bios?|testimonials?|reviews|articles?|blog posts?|posts|captions?|brochure|catalogue|catalog|slides?|documents?|pdfs?|data|spreadsheet|excel|recipes?|schedule|timetable|faqs?|about (page|us)|write-?ups?|brand name|business name|called \S+|named \S+|name is)\b/i;

/**
 * @param events optional list that receives one entry for every AI claim the code
 *               blocked or lowered (shown to the user as the "no-guess" proof).
 */
export function applyGuardrails(
  ai: AiOutput,
  texts: SourceTexts,
  allowed: TextSource[],
  events: GuardrailEvent[] = [],
): DecisionItem[] {
  return DECISION_KEYS.map((key): DecisionItem => {
    const suggestion = ai.decisions.find((d) => d.key === key);
    const base: DecisionItem = {
      key,
      status: "missing",
      confirmedBy: null,
      quote: null,
      conflictQuote: null,
      note: "Not mentioned.",
      userValue: null,
      vagueTerms: [],
      applies: true,
    };
    if (!suggestion || suggestion.status === "missing") {
      const notApplicable = suggestion?.applies === false && DECISION_BY_KEY[key].canBeNotApplicable;
      return {
        ...base,
        applies: !notApplicable,
        note: suggestion?.note?.trim() || (notApplicable ? "Does not seem to apply to this job." : base.note),
      };
    }

    // Confirmed or unclear: needs a real quote from an allowed source.
    const label = DECISION_BY_KEY[key].label;
    const claimed = STATUS_WORD[suggestion.status];
    const source: TextSource = suggestion.source ?? allowed[0];
    const sourceText = source === "request" ? texts.request : texts.reply;
    if (!suggestion.quote || !allowed.includes(source) || !sourceText) {
      events.push({
        key,
        kind: suggestion.quote ? "wrongSource" : "quoteNotFound",
        aiClaim: suggestion.quote,
        message: suggestion.quote
          ? `The AI said ${label} was ${claimed}, quoting the ${source}, which is not the text being checked. Not accepted.`
          : `The AI said ${label} was ${claimed} without quoting the client. Not accepted, so it stays To be confirmed.`,
      });
      return { ...base, note: QUOTE_NOT_FOUND };
    }
    const quote = verifyQuote(sourceText, suggestion.quote, source);
    if (!quote) {
      events.push({
        key,
        kind: "quoteNotFound",
        aiClaim: suggestion.quote,
        message: `The AI said ${label} was ${claimed}, quoting "${suggestion.quote}". Those words are not in the text, so it stays To be confirmed.`,
      });
      return { ...base, note: QUOTE_NOT_FOUND };
    }

    const vague = vagueTermsFor(quote.text, key);
    let status = suggestion.status;
    let note = suggestion.note.trim();
    if (status === "confirmed" && vague.length > 0) {
      events.push({
        key,
        kind: "vagueDowngrade",
        aiClaim: quote.text,
        message: `The AI marked ${label} as confirmed from "${quote.text}", but "${vague.join(", ")}" is vague, so it is Unclear.`,
      });
      status = "unclear";
      note = `${note} Contains vague wording (${vague.join(", ")}), so it still needs confirming.`.trim();
    }

    // Deliverables are often one word and still clear ("website", "logo"), so they are exempt.
    if (status === "confirmed" && key !== "deliverables" && quote.text.trim().split(/\s+/).length < 2) {
      events.push({
        key,
        kind: "quoteTooShort",
        aiClaim: quote.text,
        message: `The AI marked ${label} as confirmed from the single word "${quote.text}". One word is not enough to settle it, so it is Unclear.`,
      });
      status = "unclear";
      note = `Only the word "${quote.text}" backs this up, so it still needs confirming.`;
    }

    const eventWord = key === "deadline" ? eventWordNear(sourceText, quote.start, quote.end) : null;
    if (eventWord && status === "confirmed") {
      events.push({
        key,
        kind: "eventDate",
        aiClaim: quote.text,
        message: `The AI marked the deadline as confirmed from "${quote.text}", but that is when the ${eventWord} happens, not necessarily when the work is due. It is Unclear.`,
      });
      status = "unclear";
      note = `"${quote.text}" is the ${eventWord} date; when the work must be ready is not said.`;
    }

    // Content needed: "show the speakers" says what to show, not what content we will get.
    if (status === "confirmed" && key === "contentNeeded" && !CONTENT_WORDS.test(quote.text)) {
      events.push({
        key,
        kind: "contentNotNamed",
        aiClaim: quote.text,
        message: `The AI marked Content needed as confirmed from "${quote.text}", but no actual content (text, photos, menu, prices…) is named, so it is Unclear.`,
      });
      status = "unclear";
      note = `"${quote.text}" does not say which content (text, photos, prices…) will be provided.`;
    }

    // Constraints: "salon ke liye" (for the salon) is not a limit of any kind, so it is not stated.
    if (status === "confirmed" && key === "constraints" && !CONSTRAINT_WORDS.test(quote.text)) {
      events.push({
        key,
        kind: "constraintNotNamed",
        aiClaim: quote.text,
        message: `The AI marked Constraints as confirmed from "${quote.text}", but those words state no budget, platform or rule, so Constraints is Missing.`,
      });
      return { ...base, status: "missing", confirmedBy: null, quote: null, note: "No budget, platform, style or other limit is stated.", vagueTerms: [], eventWord: null, quotes: [] };
    }

    // Extra quotes (chats): keep only those really in the text, no overlaps, max 3 in total.
    const quotes: Quote[] = [quote];
    for (const extra of suggestion.moreQuotes ?? []) {
      const q = verifyQuote(sourceText, extra, source);
      if (!q) {
        events.push({
          key,
          kind: "quoteNotFound",
          aiClaim: extra,
          message: `The AI gave "${extra}" as another quote for ${label}. Those words are not in the text, so it was dropped.`,
        });
        continue;
      }
      if (quotes.length < 3 && !quotes.some((x) => x.start < q.end && q.start < x.end)) quotes.push(q);
    }
    quotes.sort((a, b) => a.start - b.start);

    // A later message changes an earlier one: both must be found, earlier first, and different.
    let conflictQuote: Quote | null = null;
    if (suggestion.earlierQuote) {
      const earlier = verifyQuote(sourceText, suggestion.earlierQuote, source);
      if (!earlier || earlier.end > quote.start || earlier.text.trim().toLowerCase() === quote.text.trim().toLowerCase()) {
        events.push({
          key,
          kind: "quoteNotFound",
          aiClaim: suggestion.earlierQuote,
          message: `The AI said "${suggestion.earlierQuote}" was changed later, but that phrase is not in the text before "${quote.text}". Ignored.`,
        });
      } else {
        conflictQuote = earlier;
        events.push({
          key,
          kind: "changedLater",
          aiClaim: quote.text,
          message: `The client first wrote "${earlier.text}" and later "${quote.text}" for ${label}. Shown as a change until you decide which one stands.`,
        });
        if (!quotes.some((x) => x.start === earlier.start)) quotes.unshift(earlier);
      }
    }

    if (conflictQuote) {
      return {
        ...base,
        status: "conflict",
        confirmedBy: null,
        quote,
        conflictQuote,
        note: `Changed later: first "${conflictQuote.text}", then "${quote.text}".`,
        vagueTerms: vague,
        eventWord,
        quotes: quotes.slice(0, 3),
      };
    }

    return {
      ...base,
      status,
      confirmedBy: status === "confirmed" ? source : null,
      quote,
      note,
      vagueTerms: vague,
      eventWord,
      quotes,
    };
  });
}

/** Every verified quote of a decision (older stored reviews only have the main one). */
export function allQuotes(d: DecisionItem): Quote[] {
  if (d.quotes && d.quotes.length) return d.quotes;
  return [d.conflictQuote, d.quote].filter((q): q is Quote => q !== null);
}

/**
 * Mixed constraints rule (pure code).
 * If Constraints is confirmed from one clear phrase ("work on Android and iPhone")
 * but the same text also contains a vague style, quality or money word elsewhere
 * ("user-friendly", "modern", "budget flexible"), Constraints is NOT settled.
 * It becomes Unclear, quoting the vague word, so the question asks about it.
 */
export function applyMixedConstraintsRule(
  decisions: DecisionItem[],
  text: string,
  events: GuardrailEvent[] = [],
): DecisionItem[] {
  return decisions.map((d) => {
    if (d.key !== "constraints" || d.status !== "confirmed" || !d.quote || d.confirmedBy === "user") return d;
    const outside = matchVagueTermsOfKinds(text, ["style", "quality", "money"]).filter(
      (m) => m.end <= d.quote!.start || m.start >= d.quote!.end,
    );
    if (outside.length === 0) return d;
    const first = outside[0];
    const word = text.slice(first.start, first.end);
    events.push({
      key: "constraints",
      kind: "mixedConstraints",
      aiClaim: d.quote.text,
      message: `The AI marked Constraints as confirmed from "${d.quote.text}", but the client also wrote "${word}", which is vague. Constraints stays Unclear.`,
    });
    return {
      ...d,
      status: "unclear",
      confirmedBy: null,
      quote: { text: word, source: d.quote.source, start: first.start, end: first.end },
      note: `"${d.quote.text}" is stated, but "${word}" is still vague.`,
      vagueTerms: [word],
    };
  });
}
