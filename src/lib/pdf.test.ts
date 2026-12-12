import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToBuffer } from "@react-pdf/renderer";
import { KickoffDocument, registerFonts } from "./pdf/KickoffDocument";
import { kickoffMarkdown } from "./pdfExport";
import { acceptAllReplyUpdates, applyUserAnswer, createWorkspace, setChecklistDone, setPendingReply } from "@/engine/workspace";
import { cafeSample, sampleReplyUpdates, sampleReview } from "@/data/sampleReview";

const fontDir = fileURLToPath(new URL("../../public/fonts", import.meta.url));

describe("kickoff export", () => {
  let ws = acceptAllReplyUpdates(setPendingReply(createWorkspace(sampleReview), cafeSample.reply!, sampleReplyUpdates));
  ws = setChecklistDone(applyUserAnswer(ws, "responsibilities", "Priya (café owner) approves"), "c-deliverables", true);

  it("renders a PDF", async () => {
    registerFonts(fontDir);
    const buf = await renderToBuffer(createElement(KickoffDocument, { ws, generatedAt: new Date("2026-12-06") }) as never);
    expect(buf.subarray(0, 4).toString()).toBe("%PDF");
    if (process.env.SAVE_PDF) writeFileSync(process.env.SAVE_PDF, buf);
  }, 30_000);

  it("Markdown lists open decisions first and keeps the client's words", () => {
    const md = kickoffMarkdown(ws, new Date("2026-12-06"));
    expect(md).toContain("**DRAFT — 2 open decisions**");
    expect(md.indexOf("## Open decisions")).toBeLessThan(md.indexOf("## Confirmed scope"));
    expect(md).toContain("> Hi! Need a modern website for my café.");
    expect(md).toContain("Priya (café owner) approves _(confirmed by you)_");
  });
});

describe("kickoff export for a WhatsApp chat (Round 3)", async () => {
  const { sampleChatClient, sampleChatReview } = await import("@/data/sampleChat");
  const chatWs = createWorkspace(sampleChatReview, sampleChatClient);

  it("renders a PDF", async () => {
    registerFonts(fontDir);
    const buf = await renderToBuffer(createElement(KickoffDocument, { ws: chatWs, generatedAt: new Date("2026-12-12") }) as never);
    expect(buf.subarray(0, 4).toString()).toBe("%PDF");
    if (process.env.SAVE_CHAT_PDF) writeFileSync(process.env.SAVE_CHAT_PDF, buf);
  }, 30_000);

  it("Markdown shows changes with both messages, the business type, sections and the messages with dates", () => {
    const md = kickoffMarkdown(chatWs, new Date("2026-12-12"));
    expect(md).toContain("Business type: Café / restaurant");
    expect(md).toContain('**Constraints** — Changed (earlier: "Budget is 20k" `msg 3 · 12 Jan, 10:05 am`; later: "Can we do 15k instead" `msg 7 · 13 Jan, 9:15 pm`)');
    expect(md).toContain("## Must-have sections (Café / restaurant)");
    expect(md).toContain("not mentioned — **To be confirmed**");
    expect(md).toContain("`msg 7 · 13 Jan, 9:15 pm`\n> Hey, spoke to my husband. Can we do 15k instead?");
  });
});
