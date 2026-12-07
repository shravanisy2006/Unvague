"use client";

// Client reply panel (B9): paste a client reply, review proposed updates (with conflict comparison), Accept/Reject, and Apply.

import { useState } from "react";
import { DECISION_BY_KEY } from "@/engine";
import type { ReplyUpdate, ReplyUpdateKind } from "@/lib/types";

interface ReplyPanelProps {
  pendingReply: ReplyUpdate[];
  hasReply: boolean;
  isCafeSample: boolean;
  loading: boolean;
  loadingReply: boolean;
  onAnalyzeReply: (reply: string) => Promise<boolean>;
  onSimulateReply: () => void;
  onDecide: (id: string, accepted: boolean) => void;
  onApply: () => void;
}

function getKindBadge(kind: ReplyUpdateKind): { label: string; className: string } {
  if (kind === "answered") {
    return { label: "Answered", className: "border-emerald-200 bg-emerald-50 text-emerald-800" };
  }
  if (kind === "stillVague") {
    return { label: "Still vague", className: "border-amber-200 bg-amber-50 text-amber-800" };
  }
  if (kind === "conflict") {
    return { label: "Conflict", className: "border-red-200 bg-red-50 text-red-800" };
  }
  return { label: "New scope", className: "border-orange-200 bg-orange-50 text-orange-800" };
}

export function ReplyPanel({
  pendingReply,
  hasReply,
  isCafeSample,
  loading,
  loadingReply,
  onAnalyzeReply,
  onSimulateReply,
  onDecide,
  onApply,
}: ReplyPanelProps) {
  const [replyDraft, setReplyDraft] = useState<string>("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ok = await onAnalyzeReply(replyDraft);
    if (ok) setReplyDraft("");
  }

  const acceptedCount = pendingReply.filter((item) => item.accepted === true).length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Client reply</h2>
          <p className="text-xs text-slate-500">
            Paste the client&apos;s answer. Proposed updates are verified against their words before anything changes.
          </p>
        </div>

        {isCafeSample && !hasReply ? (
          <button
            type="button"
            disabled={loading}
            onClick={onSimulateReply}
            className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-50"
          >
            Simulate client reply
          </button>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <label htmlFor="client-reply-input" className="sr-only">
          Paste the client&apos;s reply
        </label>
        <textarea
          id="client-reply-input"
          rows={4}
          value={replyDraft}
          onChange={(event) => setReplyDraft(event.target.value)}
          placeholder="Paste the client's reply..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={loading || !replyDraft.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
          >
            {loadingReply ? "Checking reply..." : "Check reply"}
          </button>
        </div>
      </form>

      {pendingReply.length > 0 ? (
        <div className="mt-6 space-y-3 border-t border-slate-200 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Proposed updates ({pendingReply.length})
            </h3>
            <button
              type="button"
              onClick={onApply}
              disabled={acceptedCount === 0 && pendingReply.every((item) => item.accepted === null)}
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
            >
              Apply ({acceptedCount} accepted)
            </button>
          </div>

          <ul className="space-y-3">
            {pendingReply.map((update) => {
              const badge = getKindBadge(update.kind);
              const title = update.key ? DECISION_BY_KEY[update.key].label : "Scope change";
              const earlierText = update.previous?.userValue ?? update.previous?.quote?.text ?? null;

              return (
                <li
                  key={update.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/40 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{title}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-pressed={update.accepted === true}
                        onClick={() => onDecide(update.id, true)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          update.accepted === true
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-emerald-50"
                        }`}
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        aria-pressed={update.accepted === false}
                        onClick={() => onDecide(update.id, false)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          update.accepted === false
                            ? "border-red-600 bg-red-600 text-white"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-red-50"
                        }`}
                      >
                        Reject
                      </button>
                    </div>
                  </div>

                  {update.kind === "conflict" && earlierText ? (
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <div className="rounded border border-red-200 bg-red-50/60 p-2 text-xs text-red-900">
                        <span className="font-semibold">Earlier: </span>
                        <span className="italic">&ldquo;{earlierText}&rdquo;</span>
                      </div>
                      <div className="rounded border border-red-200 bg-red-50/60 p-2 text-xs text-red-900">
                        <span className="font-semibold">Reply: </span>
                        <span className="italic">&ldquo;{update.quote.text}&rdquo;</span>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-sm italic text-slate-700">
                      &ldquo;{update.quote.text}&rdquo;
                    </p>
                  )}

                  {update.note ? (
                    <p className="mt-1 text-xs text-slate-600">{update.note}</p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}