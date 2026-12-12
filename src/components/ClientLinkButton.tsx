"use client";

// "Create client link" on the Questions step (Improvement 2). Makes a link with the
// top questions packed into the part after "#"; nothing is sent to a server.

import { useState } from "react";
import { createAnswerLink } from "@/engine/answerLink";
import type { Workspace } from "@/lib/types";

export function ClientLinkButton({ ws }: { ws: Workspace }) {
  const [link, setLink] = useState<{ url: string; count: number; left: number } | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const create = async () => {
    const made = await createAnswerLink(ws, window.location.origin);
    if (!made) {
      setStatus("The questions are too long for a link. Shorten them and try again.");
      return;
    }
    setLink(made);
    try {
      await navigator.clipboard.writeText(made.url);
      setStatus("Link copied. Send it to the client.");
    } catch {
      setStatus("Copy the link below and send it to the client.");
    }
  };

  const hasQuestions = ws.questions.length + ws.businessQuestions.length > 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-semibold text-slate-900">Or send a link the client can answer</h3>
      <p className="mt-1 text-sm text-slate-700">
        The top {Math.min(5, ws.questions.length + ws.businessQuestions.length)} questions, with options to tap. The
        client copies their answers back to you; paste them into step 4 and they are checked like any reply. Nothing
        is stored on a server.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={create}
          disabled={!hasQuestions}
          className="min-h-10 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-50 disabled:opacity-40"
        >
          Create client link
        </button>
        {status ? (
          <span className="text-sm text-slate-700" aria-live="polite">
            {status}
            {link && link.left > 0 ? ` (${link.left} question${link.left === 1 ? "" : "s"} did not fit; send those separately.)` : ""}
          </span>
        ) : null}
      </div>
      {link ? (
        <input
          readOnly
          value={link.url}
          aria-label="Client answer link"
          onFocus={(e) => e.currentTarget.select()}
          className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800"
        />
      ) : null}
    </div>
  );
}
