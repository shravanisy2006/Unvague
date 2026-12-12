"use client";

// Change-flag cards (Priority 1): surfaces decisions where a later client message changed an earlier one.

import { DECISION_BY_KEY, formatSentAt } from "@/engine";
import type { DecisionItem, DecisionKey } from "@/lib/types";
import type { ChangeFlag, QuoteRef } from "@/types/briefready";

interface ChangeFlagCardProps {
  flags: ChangeFlag[];
  decisions: DecisionItem[];
  onJumpToMessage: (messageId: string) => void;
  onResolve: (key: DecisionKey, chosenText: string) => void;
}

function QuoteTimeButton({
  quote,
  onJumpToMessage,
}: {
  quote: QuoteRef;
  onJumpToMessage: (messageId: string) => void;
}) {
  if (!quote.messageId) return null;
  const label = quote.sentAt
    ? formatSentAt({ sentAt: quote.sentAt, rawDate: "" })
    : "Jump to message";
  return (
    <button
      type="button"
      onClick={() => onJumpToMessage(quote.messageId!)}
      className="mt-1.5 inline-flex items-center rounded-full border border-black/15 bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0b0b0c] hover:bg-black/[0.04]"
    >
      {label} &rarr;
    </button>
  );
}

export function ChangeFlagCard({
  flags,
  decisions,
  onJumpToMessage,
  onResolve,
}: ChangeFlagCardProps) {
  if (flags.length === 0) return null;

  return (
    <section
      aria-label="Changed decisions in chat"
      className="rounded-xl border border-amber-300 bg-amber-50/60 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-amber-950">
          Client changed their mind ({flags.length})
        </h3>
        <span className="text-xs text-amber-800">
          Pick which message holds, or ask the client to confirm.
        </span>
      </div>

      <ul className="mt-3 space-y-3">
        {flags.map((flag) => {
          const decision = decisions.find((d) => d.key === flag.decisionKey);
          const resolvedByUser = decision?.confirmedBy === "user" && decision.userValue;
          const label = DECISION_BY_KEY[flag.decisionKey].label;

          return (
            <li
              key={flag.decisionKey}
              className="rounded-lg border border-amber-200 bg-white p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">{label}</span>
                {resolvedByUser ? (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    Confirmed by you
                  </span>
                ) : (
                  <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-800">
                    Changed later
                  </span>
                )}
              </div>

              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                <div className="rounded-md border border-slate-200 bg-slate-50/70 p-2.5 text-xs">
                  <p className="font-semibold text-slate-600">Earlier</p>
                  <p className="mt-1 italic text-slate-900">&ldquo;{flag.earlier.text}&rdquo;</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <QuoteTimeButton quote={flag.earlier} onJumpToMessage={onJumpToMessage} />
                    <button
                      type="button"
                      onClick={() => onResolve(flag.decisionKey, flag.earlier.text)}
                      className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      Use earlier
                    </button>
                  </div>
                </div>

                <div className="rounded-md border border-amber-200 bg-amber-50/50 p-2.5 text-xs">
                  <p className="font-semibold text-amber-900">Later</p>
                  <p className="mt-1 italic text-slate-900">&ldquo;{flag.later.text}&rdquo;</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <QuoteTimeButton quote={flag.later} onJumpToMessage={onJumpToMessage} />
                    <button
                      type="button"
                      onClick={() => onResolve(flag.decisionKey, flag.later.text)}
                      className="rounded-md bg-[#0b0b0c] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-black/80"
                    >
                      Use later
                    </button>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}