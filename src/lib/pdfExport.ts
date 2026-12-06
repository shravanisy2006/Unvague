// Export helpers (module 19): Kickoff & Handoff Summary as PDF or Markdown.
// Everything runs in the BROWSER. The client's text never leaves the device.
//
// Person B usage:
//   const blob = await exportKickoffPdf(ws);  downloadBlob(blob, kickoffFileName());
//   navigator.clipboard.writeText(kickoffMarkdown(ws));

import { createElement } from "react";
import { DECISION_BY_KEY, PHASE_LABEL } from "./decisions";
import type { ConfirmedBy, Phase, Workspace } from "./types";

/** Builds the PDF. Loaded on demand so the PDF library never slows the first page load. */
export async function exportKickoffPdf(ws: Workspace, fontBase?: string): Promise<Blob> {
  const [{ pdf }, { KickoffDocument, registerFonts }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./pdf/KickoffDocument"),
  ]);
  registerFonts(fontBase ?? `${window.location.origin}/fonts`);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const doc = createElement(KickoffDocument, { ws, generatedAt: new Date() }) as any;
  return pdf(doc).toBlob();
}

/** Starts a file download in the browser. */
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function kickoffFileName(date = new Date()): string {
  return `Unvague-kickoff-summary-${date.toISOString().slice(0, 10)}.pdf`;
}

const BASIS: Record<ConfirmedBy, string> = {
  request: "from the request",
  reply: "from the client's reply",
  user: "confirmed by you",
};

/** The same summary as Markdown, for "Copy as Markdown". */
export function kickoffMarkdown(ws: Workspace, date = new Date()): string {
  const open = ws.decisions.filter((d) => d.status !== "confirmed" && d.applies);
  const notApplicable = ws.decisions.filter((d) => !d.applies).map((d) => DECISION_BY_KEY[d.key].label);
  const lines: string[] = [];
  lines.push("# Kickoff & Handoff Summary", "");
  lines.push(
    open.length
      ? `**DRAFT — ${open.length} open decision${open.length === 1 ? "" : "s"}**`
      : `**Ready for kickoff — all ${ws.readiness.total} decisions confirmed**`,
  );
  lines.push(
    `Brief Readiness: ${ws.readiness.confirmed} / ${ws.readiness.total} decisions confirmed · ${ws.readiness.weighted} / 100`,
    `Generated on ${date.toISOString().slice(0, 10)} with Unvague. Not a contract.`,
    "",
  );

  if (open.length) {
    lines.push("## Open decisions (To be confirmed)", "");
    for (const d of open) {
      const q = ws.questions.find((x) => x.decision === d.key);
      const status = d.status === "conflict" ? "Conflict" : d.status === "unclear" ? "Unclear" : "Missing";
      lines.push(`- **${DECISION_BY_KEY[d.key].label}** — ${status}${d.quote ? ` (client wrote: "${d.quote.text}")` : ""}`);
      if (q) lines.push(`  - Question: ${q.text}`);
    }
    lines.push("");
  }

  lines.push("## Confirmed scope", "");
  const confirmed = ws.brief.filter((f) => f.value !== null);
  if (!confirmed.length) lines.push("Nothing is confirmed yet.");
  for (const f of confirmed) lines.push(`- **${f.label}:** ${f.value} _(${f.basis ? BASIS[f.basis] : ""})_`);
  if (notApplicable.length) lines.push("", `_Not applicable to this job: ${notApplicable.join(", ")}_`);
  lines.push("");

  if (ws.analysis.scopeChanges.length) {
    lines.push("## Added in the client's reply (scope changes)", "");
    for (const c of ws.analysis.scopeChanges) lines.push(`- "${c.quote.text}" — ${c.note}`);
    lines.push("");
  }

  if (ws.changeLog.length) {
    lines.push("## Client replies", "");
    for (const r of ws.changeLog) {
      lines.push(`**Reply ${r.round}:** score ${r.scoreBefore.confirmed} / ${r.scoreBefore.total} → ${r.scoreAfter.confirmed} / ${r.scoreAfter.total}`);
      for (const c of r.changes) lines.push(`- ${c.label}: ${c.from} → ${c.to} ("${c.quote.text}")`);
      lines.push("");
    }
  }

  lines.push("## Deliverables checklist", "");
  for (const p of ["before", "during", "handoff"] as Phase[]) {
    lines.push(`### ${PHASE_LABEL[p]}`);
    for (const c of ws.checklist.filter((x) => x.phase === p)) lines.push(`- [${c.done ? "x" : " "}] ${c.text}`);
    lines.push("");
  }

  if (ws.analysis.guardrailLog.length) {
    lines.push(`_Checked by code: ${ws.analysis.guardrailLog.length} AI suggestion(s) were blocked or lowered because the client's words did not support them._`, "");
  }

  lines.push("## Audit trail: the client's own words", "", "**Original request**", "");
  lines.push(...ws.analysis.request.split("\n").map((l) => `> ${l}`), "");
  if (ws.analysis.reply) {
    lines.push("**Client's reply**", "", ...ws.analysis.reply.split("\n").map((l) => `> ${l}`), "");
  }
  return lines.join("\n");
}
