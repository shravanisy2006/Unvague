"use client";

// Displays the 9 project decisions in DECISIONS order (B5) with selection and inline user answers.

import { useState } from "react";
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

function summarise(items: DecisionItem[]): string {
  const count = (st: string) => items.filter((d) => d.applies && (st === "unclear" ? d.status === "unclear" || d.status === "conflict" : d.status === st)).length;
  const parts = [
    [count("confirmed"), "confirmed"],
    [count("unclear"), "unclear"],
    [count("missing"), "missing"],
  ].filter(([n]) => (n as number) > 0);
  return parts.map(([n, w]) => `${n} ${w}`).join(", ") || "not applicable";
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

  // Show the first few cards; the rest open on request (or when one of them is selected).
  const FIRST = 4;
  const [expanded, setExpanded] = useState<boolean>(false);
  const selectedIndex = orderedDecisions.findIndex((d) => d.key === selectedDecisionKey);
  const showAll = expanded || selectedIndex >= FIRST;
  const visible = showAll ? orderedDecisions : orderedDecisions.slice(0, FIRST);
  const hidden = orderedDecisions.slice(FIRST);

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
        {visible.map((decision) => (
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

      {hidden.length > 0 ? (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 w-full rounded-lg border border-dashed border-black/20 px-3 py-2.5 text-sm font-medium text-[#0b0b0c] hover:bg-black/[0.03]"
        >
          {showAll
            ? "Show fewer"
            : `Show all ${orderedDecisions.length} decisions (${hidden.length} more: ${summarise(hidden)})`}
        </button>
      ) : null}
    </div>
  );
}