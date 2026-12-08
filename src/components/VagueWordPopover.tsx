"use client";

// Vague-Word Inspector (B6): explains why a flagged term creates scope risk and links to its resolving question.

import type { VagueFlag } from "@/lib/types";

interface VagueWordPopoverProps {
  flag: VagueFlag;
  onJumpToQuestion: (questionId: string) => void;
  onClose: () => void;
}

export function VagueWordPopover({
  flag,
  onJumpToQuestion,
  onClose,
}: VagueWordPopoverProps) {
  return (
    <div
      role="region"
      aria-label="Vague-Word Inspector"
      className="mt-4 rounded-lg border border-yellow-200 bg-yellow-50/80 p-3.5 text-xs text-slate-800"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-950">
            &ldquo;{flag.term}&rdquo;
          </span>
          {flag.aiSuggested ? (
            <span className="rounded-full border border-yellow-300 bg-white px-2 py-0.5 text-[11px] font-medium text-yellow-800">
              AI-suggested
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="font-medium text-slate-600 underline hover:text-slate-900"
        >
          Close
        </button>
      </div>

      <p className="mt-1.5 leading-relaxed text-slate-700">{flag.reason}</p>

      {flag.questionId ? (
        <div className="mt-2.5">
          <button
            type="button"
            onClick={() => onJumpToQuestion(flag.questionId!)}
            className="rounded-md border border-yellow-300 bg-white px-2.5 py-1 text-xs font-semibold text-yellow-900 transition-colors hover:bg-yellow-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
          >
            See the question
          </button>
        </div>
      ) : null}
    </div>
  );
}