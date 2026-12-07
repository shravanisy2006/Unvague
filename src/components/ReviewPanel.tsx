"use client";

// Displays the 9 project decisions in DECISIONS order (B5) with selection and inline user answers.

import { DECISIONS } from "@/engine";
import type { DecisionItem, DecisionKey, Readiness } from "@/lib/types";
import { DecisionCard } from "./DecisionCard";

interface ReviewPanelProps {
  decisions: DecisionItem[];
  readiness: Readiness;
  selectedDecisionKey: DecisionKey | null;
  onSelectDecision: (key: DecisionKey) => void;
  onAnswer: (key: DecisionKey, text: string) => void;
  onInclude: (key: DecisionKey, applies: boolean) => void;
}

export function ReviewPanel({
  decisions,
  readiness,
  selectedDecisionKey,
  onSelectDecision,
  onAnswer,
  onInclude,
}: ReviewPanelProps) {
  const orderedDecisions = DECISIONS.map((meta) =>
    decisions.find((item) => item.key === meta.key),
  ).filter((item): item is DecisionItem => item !== undefined);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
        <h2 className="text-base font-semibold text-slate-900">
          9 Project Decisions
        </h2>
        <span className="text-xs font-medium text-slate-600">
          {readiness.confirmed} / {readiness.total} &middot; {readiness.weighted} / 100
        </span>
      </div>

      <ul className="mt-4 space-y-2.5">
        {orderedDecisions.map((decision) => (
          <li key={decision.key}>
            <DecisionCard
              decision={decision}
              isSelected={selectedDecisionKey === decision.key}
              onSelect={onSelectDecision}
              onAnswer={onAnswer}
              onInclude={onInclude}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}