import { describe, expect, it } from "vitest";
import {
  answersToReplyText,
  buildPayload,
  cleanAnswers,
  createAnswerLink,
  decodeAnswerLink,
  encodeAnswerLink,
  pickLinkQuestions,
} from "./answerLink";
import { createWorkspace } from "./workspace";
import { blocksStart } from "./questions";
import { sampleReview } from "@/data/sampleReview";
import { sampleChatClient, sampleChatReview } from "@/data/sampleChat";
import { ANSWER_LINK_LIMITS } from "@/types/briefready";

const cafe = createWorkspace(sampleReview);

describe("picking the questions", () => {
  it("max 5, blockers first, then business questions", () => {
    const qs = pickLinkQuestions(cafe);
    expect(qs.length).toBeLessThanOrEqual(5);
    const firstNonBlocker = qs.findIndex((q) => !blocksStart(q.key) && !q.id.startsWith("b-"));
    const lastBlocker = qs.map((q) => blocksStart(q.key) && !q.id.startsWith("b-")).lastIndexOf(true);
    expect(firstNonBlocker === -1 || lastBlocker < firstNonBlocker).toBe(true);
    expect(qs.some((q) => q.id.startsWith("b-"))).toBe(true);
  });

  it("a change between two messages offers the client's own two versions", () => {
    const ws = createWorkspace(sampleChatReview, sampleChatClient);
    const qs = pickLinkQuestions(ws, 9);
    const budget = qs.find((q) => q.key === "constraints")!;
    expect(budget.options).toEqual(["Budget is 20k", "Can we do 15k instead"]);
  });
});

describe("encode / decode", () => {
  it("round-trips through the # part of a link", async () => {
    const payload = buildPayload(cafe);
    const hash = await encodeAnswerLink(payload);
    expect(hash.startsWith("a1.")).toBe(true);
    expect(hash).not.toMatch(/[+/=]/); // safe in a URL
    const back = await decodeAnswerLink(`#a=${hash}`);
    expect(back).toEqual({ ok: true, payload });
  });

  it("the link has no client text outside the questions and stays short", async () => {
    const link = await createAnswerLink(cafe, "https://unvague-roan.vercel.app");
    expect(link).not.toBeNull();
    expect(link!.url.startsWith("https://unvague-roan.vercel.app/answer#a=a1.")).toBe(true);
    expect(link!.url.split("#")[1].length).toBeLessThanOrEqual(ANSWER_LINK_LIMITS.maxHashChars);
  });

  it("an edited or broken link gives a plain error, never a crash", async () => {
    const hash = await encodeAnswerLink(buildPayload(cafe));
    for (const bad of ["", "#", "#a=zz", `#a=${hash.slice(0, 20)}`, `#a=${hash}x!`, "#a=j1.eyJ2IjoyfQ"]) {
      const r = await decodeAnswerLink(bad);
      expect(r.ok).toBe(false);
    }
  });

  it("rejects a link with too many questions", async () => {
    const payload = buildPayload(cafe);
    const tooMany = { ...payload, questions: Array(6).fill(payload.questions[0]) };
    const json = btoa(JSON.stringify(tooMany)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect((await decodeAnswerLink(`#a=j1.${json}`)).ok).toBe(false);
  });
});

describe("answers → reply text", () => {
  const payload = buildPayload(cafe);
  const [q1, q2] = payload.questions;

  it("one line per answered question; unanswered ones are left out", () => {
    const text = answersToReplyText(payload, { [q1.id]: "  14 February,   fixed  ", [q2.id]: "" });
    expect(text.split("\n")).toEqual(["My answers:", expect.stringContaining(": 14 February, fixed")]);
  });

  it("long answers are cut to the limit; nothing answered gives empty text", () => {
    const long = "x".repeat(500);
    expect(cleanAnswers(payload, { [q1.id]: long })[q1.id]).toHaveLength(ANSWER_LINK_LIMITS.maxAnswerChars);
    expect(answersToReplyText(payload, {})).toBe("");
  });

  it("ignores answers to questions that are not in the link", () => {
    expect(cleanAnswers(payload, { "made-up": "yes" })).toEqual({});
  });
});
