import { describe, expect, it } from "vitest";
import { clientText, formatSentAt, guessClient, linkQuote, looksLikeChat, messageAt, parseChat } from "./chat";
import { applyGuardrails, allQuotes } from "./guardrails";
import { createWorkspace, applyUserAnswer } from "./workspace";
import { buildQuestions } from "./questions";
import { sampleChatClient, sampleChatReview, sampleChatTranscript } from "@/data/sampleChat";
import type { AiOutput } from "@/lib/types";

describe("parseChat: supported WhatsApp formats", () => {
  it("Android, 24-hour, 2-digit year", () => {
    const t = parseChat("12/01/26, 22:15 - Asha: Need a website\n12/01/26, 22:16 - Me: Sure");
    expect(t.format).toBe("android");
    expect(t.messages).toHaveLength(2);
    expect(t.messages[0]).toMatchObject({ id: "m1", sender: "Asha", text: "Need a website", sentAt: "2026-01-12T22:15:00" });
  });

  it("Android, 12-hour with a narrow space before pm, 4-digit year", () => {
    const t = parseChat("12/01/2026, 10:15 pm - Asha: Hello");
    expect(t.format).toBe("android12");
    expect(t.messages[0].sentAt).toBe("2026-01-12T22:15:00");
  });

  it("iPhone, with seconds and brackets", () => {
    const t = parseChat("[12/01/26, 9:05:41 AM] Asha: Logo please\n[12/01/26, 12:30:00 PM] Asha: By Friday");
    expect(t.format).toBe("ios");
    expect(t.messages.map((m) => m.sentAt)).toEqual(["2026-01-12T09:05:00", "2026-01-12T12:30:00"]);
  });

  it("joins multi-line messages and skips system lines, media and deleted messages", () => {
    const t = parseChat(
      [
        "12/01/26, 10:00 - Messages and calls are end-to-end encrypted.",
        "12/01/26, 10:01 - Asha: Pages:",
        "Home and Menu",
        "12/01/26, 10:02 - Asha: <Media omitted>",
        "12/01/26, 10:03 - Asha: This message was deleted",
        "12/01/26, 10:04 - Asha: Budget 20k <This message was edited>",
      ].join("\n"),
    );
    expect(t.messages.map((m) => m.text)).toEqual(["Pages:\nHome and Menu", "Budget 20k"]);
    expect(t.skippedLines).toBe(3);
  });

  it("a chat pasted without dates (Name: message)", () => {
    const t = parseChat("Asha: Need a site\nMe: ok\nAsha: also a logo");
    expect(t.format).toBe("plain");
    expect(t.messages.map((m) => m.sender)).toEqual(["Asha", "Me", "Asha"]);
    expect(t.messages[0].sentAt).toBeNull();
  });

  it("tells a chat from a single message", () => {
    expect(looksLikeChat("Need a modern website for my café. Keep it simple.")).toBe(false);
    expect(looksLikeChat("Asha: hi\nMe: hello\nAsha: need a site")).toBe(true);
  });
});

describe("clientText", () => {
  const t = parseChat("1/2/26, 10:00 - A: one\n1/2/26, 10:01 - B: reply\n1/2/26, 10:02 - A: two");

  it("keeps only the client's messages and records where each one sits", () => {
    const c = clientText(t, "A");
    expect(c.text).toBe("one\n\ntwo");
    expect(c.messages.map((m) => c.text.slice(m.start, m.end))).toEqual(["one", "two"]);
    expect(messageAt(c.messages, c.text.indexOf("two"))!.id).toBe("m3");
  });

  it("drops the OLDEST messages when the chat is too long", () => {
    const c = clientText(t, "A", 5);
    expect(c.text).toBe("two");
    expect(c.droppedOldMessages).toBe(1);
  });

  it("guesses the client as the person who wrote the most", () => {
    expect(guessClient(sampleChatTranscript)).toBe("Priya");
  });
});

describe("dates", () => {
  it("formats a message time for the screen", () => {
    expect(formatSentAt({ sentAt: "2026-01-13T21:15:00", rawDate: "" })).toBe("13 Jan, 9:15 pm");
    expect(formatSentAt({ sentAt: "2026-01-13T00:05:00", rawDate: "" })).toBe("13 Jan, 12:05 am");
  });
});

describe("guardrails for chats", () => {
  const text = "Budget is 20k\n\nCan we do 15k instead?";
  const base = (over: Partial<AiOutput["decisions"][number]>): AiOutput => ({
    decisions: [{ key: "constraints", status: "confirmed", quote: "Can we do 15k instead?", source: "request", note: "", applies: true, ...over }],
    extraVagueTerms: [],
    newScope: [],
  });

  it("a verified earlier phrase makes it a Conflict with both quotes", () => {
    const events: never[] = [];
    const d = applyGuardrails(base({ earlierQuote: "Budget is 20k" }), { request: text, reply: null }, ["request"], events)
      .find((x) => x.key === "constraints")!;
    expect(d.status).toBe("conflict");
    expect(d.conflictQuote!.text).toBe("Budget is 20k");
    expect(d.quote!.text).toBe("Can we do 15k instead"); // trailing "?" is trimmed by the quote checker
    expect(allQuotes(d).map((q) => q.text)).toEqual(["Budget is 20k", "Can we do 15k instead"]);
  });

  it("ignores an 'earlier' phrase that is not in the text or comes after", () => {
    for (const earlierQuote of ["Budget is 30k", "Can we do 15k instead?"]) {
      const d = applyGuardrails(base({ earlierQuote }), { request: text, reply: null }, ["request"]).find((x) => x.key === "constraints")!;
      expect(d.status).not.toBe("conflict");
    }
  });

  it("keeps only extra quotes that are really in the text", () => {
    const d = applyGuardrails(base({ moreQuotes: ["Budget is 20k", "made-up words"] }), { request: text, reply: null }, ["request"])
      .find((x) => x.key === "constraints")!;
    expect(allQuotes(d).map((q) => q.text)).toEqual(["Budget is 20k", "Can we do 15k instead"]);
  });
});

describe("sample chat, end to end", () => {
  it("every stored quote passes the code checks and links to its message", () => {
    const ws = createWorkspace(sampleChatReview, sampleChatClient);
    expect(sampleChatReview.guardrailLog.filter((e) => e.kind === "quoteNotFound")).toEqual([]);
    expect(ws.changeFlags.map((f) => f.decisionKey).sort()).toEqual(["constraints", "pages"]);
    const budget = ws.changeFlags.find((f) => f.decisionKey === "constraints")!;
    expect(budget.earlier).toMatchObject({ text: "Budget is 20k", messageId: "m3" });
    expect(budget.later).toMatchObject({ text: "Can we do 15k instead", messageId: "m7", sentAt: "2026-01-13T21:15:00" });
    const features = ws.decisions.find((d) => d.key === "features")!;
    expect(allQuotes(features)).toHaveLength(2);
    expect(linkQuote(allQuotes(features)[0], sampleChatClient.messages).messageId).toBe("m1");
  });

  it("asks which version stands, and the flag is resolved once the user answers", () => {
    let ws = createWorkspace(sampleChatReview, sampleChatClient);
    const q = buildQuestions(ws.decisions).find((x) => x.decision === "constraints")!;
    expect(q.text).toContain("Budget is 20k");
    expect(q.text).toContain("Can we do 15k instead");
    ws = applyUserAnswer(ws, "constraints", "15,000 rupees");
    expect(ws.changeFlags.find((f) => f.decisionKey === "constraints")!.resolved).toBe(true);
    expect(ws.changeFlags.find((f) => f.decisionKey === "pages")!.resolved).toBe(false);
  });
});

describe("Content needed must name real content (8 Dec false confirmation)", () => {
  const run = (text: string, quote: string) =>
    applyGuardrails(
      { decisions: [{ key: "contentNeeded", status: "confirmed", quote, source: "request", note: "", applies: true }], extraVagueTerms: [], newScope: [] },
      { request: text, reply: null },
      ["request"],
    ).find((d) => d.key === "contentNeeded")!;

  it("'show the speakers' is not settled content", () => {
    expect(run("Webinar page, show the speakers and the agenda", "show the speakers").status).toBe("unclear");
  });

  it.each(["send photos later", "the menu with prices", "I'll write the About us text"])("'%s' stays confirmed", (q) => {
    expect(run(`Note: ${q}.`, q).status).toBe("confirmed");
  });
});

it("a given brand name counts as content for a logo", () => {
  const d = applyGuardrails(
    { decisions: [{ key: "contentNeeded", status: "confirmed", quote: "tea brand called Leafline", source: "request", note: "", applies: true }], extraVagueTerms: [], newScope: [] },
    { request: "A logo for my tea brand called Leafline", reply: null },
    ["request"],
  ).find((x) => x.key === "contentNeeded")!;
  expect(d.status).toBe("confirmed");
});

describe("Constraints must state a real limit (12 Dec false confirmation)", () => {
  const run = (text: string, quote: string) =>
    applyGuardrails(
      { decisions: [{ key: "constraints", status: "confirmed", quote, source: "request", note: "", applies: true }], extraVagueTerms: [], newScope: [] },
      { request: text, reply: null },
      ["request"],
    ).find((d) => d.key === "constraints")!;

  it("'salon ke liye' (for the salon) is not a constraint", () => {
    const d = run("Bhai mere salon ke liye website chahiye", "salon ke liye");
    expect(d.status).toBe("missing");
    expect(d.quote).toBeNull();
  });

  it.each([
    ["Budget around 5000 rupees", "Budget around 5000 rupees"],
    ["Go live on my existing domain", "on my existing domain"],
    ["Must stay on WordPress, no login needed", "Must stay on WordPress, no login needed"],
    ["Budget 30,000 rupees", "Budget 30,000 rupees"],
    ["Works on Android and iPhone", "Android and iPhone"],
    ["Use our brand colours, dark theme", "Use our brand colours"],
  ])("'%s' stays confirmed", (text, q) => {
    expect(run(text, q).status).toBe("confirmed");
  });
});

describe("source labels", () => {
  it("chat quotes show the message number and time; others show where they came from", async () => {
    const { provenanceLabel, isChangedLater } = await import("./chat");
    const ws = createWorkspace(sampleChatReview, sampleChatClient);
    const budget = ws.decisions.find((d) => d.key === "constraints")!;
    expect(provenanceLabel(budget.conflictQuote!, sampleChatClient.messages)).toBe("msg 3 · 12 Jan, 10:05 am");
    expect(provenanceLabel(budget.quote!, sampleChatClient.messages)).toBe("msg 7 · 13 Jan, 9:15 pm");
    expect(provenanceLabel({ ...budget.quote!, source: "reply" }, null)).toBe("client reply");
    expect(provenanceLabel(budget.quote!, null)).toBe("request");
    expect(isChangedLater(budget)).toBe(true);
  });
});
