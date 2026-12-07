"use client";

// Export buttons (B10): builds the Kickoff & Handoff Summary PDF in the browser and copies Markdown.

import { useState } from "react";
import { downloadBlob, exportKickoffPdf, kickoffFileName, kickoffMarkdown } from "@/lib/pdfExport";
import type { Workspace } from "@/lib/types";

interface ExportButtonsProps {
  ws: Workspace;
}

export function ExportButtons({ ws }: ExportButtonsProps) {
  const [buildingPdf, setBuildingPdf] = useState<boolean>(false);
  const [copiedMd, setCopiedMd] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const openCount = ws.decisions.filter((d) => d.applies && d.status !== "confirmed").length;
  const pdfTooltip =
    openCount > 0
      ? `Draft - ${openCount} open decision${openCount === 1 ? "" : "s"}`
      : "Ready for kickoff";

  async function handleDownloadPdf() {
    setBuildingPdf(true);
    setExportError(null);
    try {
      const blob = await exportKickoffPdf(ws);
      downloadBlob(blob, kickoffFileName());
    } catch {
      setExportError("Could not build the PDF. Please try again.");
    } finally {
      setBuildingPdf(false);
    }
  }

  async function handleCopyMarkdown() {
    setExportError(null);
    try {
      await navigator.clipboard.writeText(kickoffMarkdown(ws));
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 2000);
    } catch {
      setExportError("Could not copy Markdown to your clipboard.");
    }
  }

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={buildingPdf}
          title={pdfTooltip}
          onClick={() => void handleDownloadPdf()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
        >
          {buildingPdf ? (
            <span
              aria-hidden="true"
              className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"
            />
          ) : null}
          {buildingPdf ? "Building PDF..." : "Download Kickoff PDF"}
        </button>

        <button
          type="button"
          onClick={() => void handleCopyMarkdown()}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {copiedMd ? "Copied!" : "Copy as Markdown"}
        </button>
      </div>

      {exportError ? (
        <p role="alert" className="text-xs text-red-700">
          {exportError}
        </p>
      ) : null}
    </div>
  );
}