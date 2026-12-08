"use client";

// "Ask these first": the three most important open questions, so the Review step
// starts with what to do next instead of nine cards at once.

import { blocksStart, DECISION_BY_KEY } from "@/engine";
import type { ClientQuestion } from "@/lib/types";

interface TopQuestionsCardProps {
  questions: ClientQuestion[];
  onSeeAll: () => void;
}

export function TopQuestionsCard({ questions, onSeeAll }: TopQuestionsCardProps) {
  if (questions.length === 0) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 text-sm font-medium text-emerald-800">
        Nothing left to ask. This brief is ready.
      </div>
    );
  }
  const top = questions.slice(0, 3);
  return (
    <div className="rounded-xl border border-black/10 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-[#0b0b0c]">Ask these first</h2>
        <span className="text-xs text-black/70">
          {top.length} of {questions.length} questions
        </span>
      </div>
      <ol className="mt-3 space-y-2.5">
        {top.map((q, i) => (
          <li key={q.id} className="flex gap-3 text-sm leading-relaxed text-[#0b0b0c]">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0b0b0c] font-mono text-[11px] text-[#ffe14d]">
              {i + 1}
            </span>
            <span>
              <span className="block text-xs font-semibold text-black/70">
                {DECISION_BY_KEY[q.decision].label}
                {blocksStart(q.decision) ? " · blocks the start" : ""}
              </span>
              {q.text}
            </span>
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={onSeeAll}
        className="mt-4 inline-flex min-h-10 items-center rounded-full bg-[#0b0b0c] px-4 text-sm font-semibold text-white hover:bg-black/80"
      >
        See all {questions.length} and copy them →
      </button>
    </div>
  );
}
