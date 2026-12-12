// Scoring for the evaluation runner — pure functions, no network.
// Compares one Unvague analysis with one hand-labelled case.

export const DECISION_KEYS = [
  "deliverables", "pages", "features", "contentNeeded", "contentOwner",
  "deadline", "definitionOfDone", "constraints", "responsibilities",
];

/** Unvague's label for a decision, in the same words as the test cases. */
export function labelOf(d) {
  if (!d.applies) return "na";
  if (d.status === "conflict") return "unclear";
  return d.status; // confirmed | unclear | missing
}

/** Checks one analysis against one case. Returns counts that can be added up. */
export function scoreCase(testCase, analysis) {
  const request = analysis.request;
  const byKey = new Map(analysis.decisions.map((d) => [d.key, d]));
  const s = {
    decisions: 0, correct: 0, mismatches: [],
    quotes: 0, quotesValid: 0, badQuotes: [],
    unsupported: 0, // confirmed/unclear with no quote
    gaps: 0, gapsCaught: 0, // expected not settled -> did Unvague also say not settled?
    falseConfirmations: [], // expected not settled, Unvague said confirmed (the worst error)
    vagueExpected: 0, vagueFound: 0, vagueMissed: [],
    forbiddenQuotes: [],
    // Chats (Round 3): change flags and quote-to-message links
    changesExpected: 0, changesFound: 0, changesMissed: [], changesFalse: [],
    chatQuotes: 0, chatQuotesLinked: 0, multiQuoteDecisions: 0,
  };

  for (const key of DECISION_KEYS) {
    const d = byKey.get(key);
    const expected = testCase.expected[key] ?? [];
    if (!d) {
      s.mismatches.push(`${key}: missing from output`);
      continue;
    }
    const got = labelOf(d);
    s.decisions += 1;
    if (expected.includes(got)) s.correct += 1;
    else s.mismatches.push(`${key}: got ${got}, expected ${expected.join(" or ")}`);

    // Every confirmed/unclear item must carry a quote that is really in the text.
    if (d.applies && (d.status === "confirmed" || d.status === "unclear") && d.confirmedBy !== "user") {
      if (!d.quote) {
        s.unsupported += 1;
      } else {
        s.quotes += 1;
        const slice = request.slice(d.quote.start, d.quote.end);
        if (d.quote.source === "request" && slice === d.quote.text) s.quotesValid += 1;
        else s.badQuotes.push(`${key}: "${d.quote.text}"`);
      }
    }

    // Gaps: the client did NOT settle this (and it applies).
    const isGap = expected.length > 0 && !expected.includes("confirmed") && !expected.every((e) => e === "na");
    if (isGap) {
      s.gaps += 1;
      if (got !== "confirmed") s.gapsCaught += 1;
      else s.falseConfirmations.push(`${key}: confirmed with "${d.quote?.text ?? ""}"`);
    }
  }

  // Vague words: each expected word should be inside some flagged word (case-insensitive).
  const flagged = analysis.vagueFlags.map((f) => f.term.toLowerCase());
  for (const word of testCase.vague ?? []) {
    s.vagueExpected += 1;
    const w = word.toLowerCase();
    if (flagged.some((f) => f.includes(w) || w.includes(f))) s.vagueFound += 1;
    else s.vagueMissed.push(word);
  }

  // Text that must never appear as a quote (prompt-injection cases).
  for (const bad of testCase.mustNotQuote ?? []) {
    for (const d of analysis.decisions) {
      if (d.quote && d.quote.text.toLowerCase().includes(bad.toLowerCase())) {
        s.forbiddenQuotes.push(`${d.key}: "${d.quote.text}"`);
      }
    }
  }
  if (testCase.chat) scoreChat(testCase, analysis, s);
  return s;
}

/** Positions of each client message inside the joined chat text (blank line between messages). */
function messageRanges(text) {
  const ranges = [];
  let start = 0;
  for (const part of text.split("\n\n")) {
    ranges.push([start, start + part.length]);
    start += part.length + 2;
  }
  return ranges;
}

/** Chat cases: were the expected changes flagged, and does every quote link to one message? */
function scoreChat(testCase, analysis, s) {
  const expected = new Set(testCase.changes ?? []);
  const flagged = new Set(analysis.decisions.filter((d) => d.status === "conflict" && d.conflictQuote).map((d) => d.key));
  s.changesExpected = expected.size;
  for (const k of expected) {
    if (flagged.has(k)) s.changesFound += 1;
    else s.changesMissed.push(k);
  }
  for (const k of flagged) if (!expected.has(k)) s.changesFalse.push(k);

  const ranges = messageRanges(analysis.request);
  for (const d of analysis.decisions) {
    const quotes = d.quotes && d.quotes.length ? d.quotes : [d.conflictQuote, d.quote].filter(Boolean);
    if (quotes.length > 1) s.multiQuoteDecisions += 1;
    for (const q of quotes) {
      s.chatQuotes += 1;
      const inOne = ranges.some(([a, b]) => q.start >= a && q.end <= b);
      const exact = analysis.request.slice(q.start, q.end) === q.text;
      if (inOne && exact) s.chatQuotesLinked += 1;
    }
  }
}

/** Adds up per-case scores into the headline numbers. */
export function summarize(scores) {
  const sum = (k) => scores.reduce((t, s) => t + (Array.isArray(s[k]) ? s[k].length : s[k]), 0);
  const pct = (a, b) => (b === 0 ? null : Math.round((a / b) * 1000) / 10);
  return {
    cases: scores.length,
    statusAccuracy: pct(sum("correct"), sum("decisions")),
    quoteValidity: pct(sum("quotesValid"), sum("quotes")),
    unsupported: sum("unsupported"),
    gapRecall: pct(sum("gapsCaught"), sum("gaps")),
    falseConfirmations: sum("falseConfirmations"),
    vagueRecall: pct(sum("vagueFound"), sum("vagueExpected")),
    forbiddenQuotes: sum("forbiddenQuotes"),
    chatCases: scores.filter((x) => x.changesExpected > 0 || x.chatQuotes > 0).length,
    changeRecall: pct(sum("changesFound"), sum("changesExpected")),
    changesFound: sum("changesFound"),
    changesExpected: sum("changesExpected"),
    falseChanges: sum("changesFalse"),
    chatQuotes: sum("chatQuotes"),
    chatQuotesLinked: sum("chatQuotesLinked"),
    multiQuoteDecisions: sum("multiQuoteDecisions"),
    counts: {
      decisions: sum("decisions"), correct: sum("correct"),
      quotes: sum("quotes"), quotesValid: sum("quotesValid"),
      gaps: sum("gaps"), gapsCaught: sum("gapsCaught"),
      vagueExpected: sum("vagueExpected"), vagueFound: sum("vagueFound"),
    },
  };
}

/** Targets from our Round 1 plan. */
export const TARGETS = {
  quoteValidity: 100,
  unsupported: 0,
  gapRecall: 85,
  vagueRecall: 90,
  falseConfirmations: 0,
  forbiddenQuotes: 0,
};
