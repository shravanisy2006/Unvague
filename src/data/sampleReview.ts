// A hand-written review of the café sample, in the shared data shape (module 0c).
// The frontend can be built against this before the AI is connected.
// Quote positions are calculated with indexOf, so they always match the text.

import type { Analysis, DecisionItem, DecisionKey, Quote, Status, TextSource } from "@/lib/types";
import { SAMPLES } from "./samples";

const cafe = SAMPLES.find((s) => s.id === "cafe")!;

function quote(text: string, source: TextSource = "request"): Quote {
  const haystack = source === "request" ? cafe.request : cafe.reply!;
  const start = haystack.indexOf(text);
  if (start === -1) throw new Error(`Sample quote not found: "${text}"`);
  return { text, source, start, end: start + text.length };
}

function item(
  key: DecisionKey,
  status: Status,
  q: Quote | null,
  note: string,
  vagueTerms: string[] = [],
): DecisionItem {
  return {
    key,
    status,
    confirmedBy: status === "confirmed" ? (q?.source ?? null) : null,
    quote: q,
    conflictQuote: null,
    note,
    userValue: null,
    vagueTerms,
  };
}

export const sampleReview: Analysis = {
  request: cafe.request,
  reply: null,
  decisions: [
    item("deliverables", "confirmed", quote("website for my café"), "A website for a café."),
    item("pages", "unclear", quote("just a few pages"), "How many pages, and which ones?", ["few"]),
    item("features", "missing", null, "No features mentioned (menu, booking, map, ordering?)."),
    item("contentNeeded", "missing", null, "No mention of text, menu or other content."),
    item("contentOwner", "confirmed", quote("Will send photos later"), "Client will provide photos."),
    item("deadline", "unclear", quote("ASAP"), "No date given; 'ASAP' is a vague term.", ["ASAP"]),
    item("definitionOfDone", "missing", null, "Hosting, domain and revision rounds not mentioned."),
    item("constraints", "unclear", quote("modern website"), "'Modern' and 'simple' need a reference.", [
      "modern",
      "simple",
    ]),
    item("responsibilities", "missing", null, "Who approves the work is not mentioned."),
  ],
  vagueFlags: [
    { term: "modern", ...pos("modern"), aiSuggested: false, reason: "Means different things to different people.", questionId: "q-constraints" },
    { term: "simple", ...pos("simple"), aiSuggested: false, reason: "Could mean fewer pages, fewer features, or a plain design.", questionId: "q-constraints" },
    { term: "few", ...pos("few"), aiSuggested: false, reason: "No number: could be 3 pages or 8.", questionId: "q-pages" },
    { term: "ASAP", ...pos("ASAP"), aiSuggested: false, reason: "No date to plan or price against.", questionId: "q-deadline" },
  ],
  questions: [
    { id: "q-deadline", decision: "deadline", text: "Do you have a date in mind for the site to go live?" },
    { id: "q-pages", decision: "pages", text: "Which pages would you like, e.g. Home, Menu, About, Contact?" },
    { id: "q-features", decision: "features", text: "Should the site include anything beyond information, like online booking or ordering?" },
    { id: "q-contentNeeded", decision: "contentNeeded", text: "Will you send the text for each page, or should we write it?" },
    { id: "q-definitionOfDone", decision: "definitionOfDone", text: "What does \"done\" look like for you: live on your own domain, with how many rounds of changes?" },
    { id: "q-constraints", decision: "constraints", text: "When you say \"modern\" and \"simple\", is there a website you like that we could use as a reference?" },
    { id: "q-responsibilities", decision: "responsibilities", text: "Who will review and approve the site on your side?" },
  ],
  scopeChanges: [],
};

function pos(term: string) {
  const q = quote(term);
  return { source: q.source, start: q.start, end: q.end };
}
