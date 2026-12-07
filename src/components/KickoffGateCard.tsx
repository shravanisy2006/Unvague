"use client";

// Kickoff Gate: "start now, or send the questions first?" Built from kickoffGate(ws).

import type { KickoffGate } from "@/engine";

interface KickoffGateCardProps {
  gate: KickoffGate;
  onJumpToQuestion: (questionId: string) => void;
}

export function KickoffGateCard({ gate, onJumpToQuestion }: KickoffGateCardProps) {
  const tone = gate.ready
    ? "border-emerald-200 bg-emerald-50/60"
    : "border-orange-200 bg-orange-50/60";

  return (
    <div className={`rounded-xl border p-5 ${tone}`} aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Kickoff gate</h2>
        <span className="text-xs font-medium text-slate-600">
          {gate.settled} / {gate.total} must-haves settled
        </span>
      </div>

      <p className={`mt-2 text-base font-semibold ${gate.ready ? "text-emerald-800" : "text-orange-800"}`}>
        {gate.ready ? "✓ " : ""}
        {gate.headline}
      </p>
      <p className="mt-1 text-sm text-slate-700">{gate.advice}</p>

      <ul className="mt-3 space-y-1.5">
        {gate.items.map((item) => (
          <li key={item.key} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`inline-block h-2.5 w-2.5 rounded-full ${item.settled ? "bg-emerald-500" : "bg-orange-400"}`}
              />
              <span className={item.settled ? "text-slate-700" : "font-medium text-slate-900"}>{item.label}</span>
              <span className="sr-only">{item.settled ? "settled" : "open"}</span>
            </span>
            {!item.settled && item.questionId ? (
              <button
                type="button"
                onClick={() => onJumpToQuestion(item.questionId!)}
                className="text-xs font-medium text-indigo-700 underline hover:text-indigo-900"
              >
                See the question
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
