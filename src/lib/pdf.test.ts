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
