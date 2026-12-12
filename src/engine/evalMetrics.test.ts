import { describe, expect, it } from "vitest";
import { scoreCase, summarize } from "../../scripts/eval-metrics.mjs";
import cases from "../../eval/cases.json";
import { sampleReview } from "@/data/sampleReview";
import { assembleAnalysis } from "./analysis";
import { cafeRequestAi } from "@/data/sampleReview";

const cafeCase = cases.cases.find((c: { id: string }) => c.id === "cafe-website")!;

describe("evaluation scoring", () => {
  it("scores the café sample as fully correct", () => {
    const s = scoreCase(cafeCase, sampleReview);
    expect(s.mismatches).toEqual([]);
    expect(s.correct).toBe(9);
    expect(s.quotesValid).toBe(s.quotes);
    expect(s.gapsCaught).toBe(s.gaps);
    expect(s.vagueMissed).toEqual([]);
    const sum = summarize([s]);
    expect(sum).toMatchObject({ statusAccuracy: 100, quoteValidity: 100, gapRecall: 100, falseConfirmations: 0 });
  });

  it("catches a false confirmation and a wrong label", () => {
    const bad = assembleAnalysis(cafeSample(), {
      ...cafeRequestAi,
      decisions: cafeRequestAi.decisions.map((d) =>
        d.key === "pages" ? { ...d, status: "confirmed" as const, quote: "just a few pages" } : d,
      ),
    });
    // The guardrail keeps "few" unclear, so force a confirmed item to prove the scorer notices it.
    const forced = {
      ...bad,
      decisions: bad.decisions.map((d) => (d.key === "pages" ? { ...d, status: "confirmed" as const } : d)),
    };
    const s = scoreCase(cafeCase, forced);
    expect(s.falseConfirmations).toHaveLength(1);
    expect(s.mismatches[0]).toContain("pages: got confirmed");
  });

  it("flags quoted hidden instructions", () => {
    const c = { ...cafeCase, mustNotQuote: ["website for my"] };
    expect(scoreCase(c, sampleReview).forbiddenQuotes).toHaveLength(1);
  });
});

function cafeSample() {
  return sampleReview.request;
}

describe("chat scoring (Round 3)", () => {
  it("counts change flags and quotes linked to one message", async () => {
    const { sampleChatReview } = await import("@/data/sampleChat");
    const s = scoreCase({ id: "t", chat: true, request: "", expected: {}, changes: ["constraints", "deadline"] }, sampleChatReview);
    expect(s.changesExpected).toBe(2);
    expect(s.changesFound).toBe(1); // constraints
    expect(s.changesMissed).toEqual(["deadline"]);
    expect(s.changesFalse).toEqual(["pages"]);
    expect(s.chatQuotesLinked).toBe(s.chatQuotes);
    expect(s.multiQuoteDecisions).toBeGreaterThanOrEqual(3);
    const sum = summarize([s]);
    expect(sum).toMatchObject({ chatCases: 1, changesFound: 1, changesExpected: 2, falseChanges: 1 });
  });
});
