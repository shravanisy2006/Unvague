import { describe, expect, it } from "vitest";
import { maskContactDetails } from "./mask";
import { DECISIONS } from "@/lib/decisions";
import { assumptionTrapCafe } from "@/data/assumptionTrap";
import { sampleReview } from "@/data/sampleReview";

describe("contact masking", () => {
  it("hides emails and Indian / international phone numbers", () => {
    const r = maskContactDetails(
      "Mail priya.k@cafe-bloom.in or call +91 98765 43210, office 020-2567 8901, US +1 (415) 555-0132.",
    );
    expect(r.text).toBe(
      "Mail [email hidden] or call [phone hidden], office [phone hidden], US [phone hidden].",
    );
    expect(r).toMatchObject({ emails: 1, phones: 3 });
  });

  it("leaves budgets, dates and small numbers alone", () => {
    const text = "Budget 20,000 rupees, maybe 25,000. Live by 15/01/2027. 3 pages, 1000 words, team size 4.";
    expect(maskContactDetails(text)).toEqual({ text, emails: 0, phones: 0 });
  });

  it("handles a plain 10-digit mobile number", () => {
    expect(maskContactDetails("WhatsApp me on 9876543210").text).toBe("WhatsApp me on [phone hidden]");
  });
});

describe("assumption trap sample", () => {
  it("covers every decision exactly once, in order", () => {
    expect(assumptionTrapCafe.map((f) => f.key)).toEqual(DECISIONS.map((d) => d.key));
  });

  it("only marks as not guessed what the safe review actually confirmed", () => {
    const confirmed = new Set(sampleReview.decisions.filter((d) => d.status === "confirmed").map((d) => d.key));
    for (const f of assumptionTrapCafe.filter((x) => !x.guessed)) expect(confirmed.has(f.key)).toBe(true);
    expect(assumptionTrapCafe.filter((f) => f.guessed).length).toBeGreaterThanOrEqual(7);
  });
});
