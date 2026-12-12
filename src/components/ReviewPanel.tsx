"use client";

// Displays the 9 project decisions grouped: blockers first, other open points, then confirmed (folded).

import { useState } from "react";
import { DECISIONS, blocksStart, isChangedLater } from "@/engine";
import type { DecisionItem, DecisionKey, Readiness } from "@/lib/types";
import type { ChatMessage } from "@/types/briefready";
import { DecisionCard } from "./DecisionCard";
import { ScopeMarker, scopeMarkerState } from "./ScopeMarker";

interface ReviewPanelProps {
  decisions: DecisionItem[];
  readiness: Readiness;
  selectedDecisionKey: DecisionKey | null;
  onSelectDecision: (key: DecisionKey) => void;
  onAnswer: (key: DecisionKey, text: string) => void;
  onInclude: (key: DecisionKey, applies: boolean) => void;
  messages?: ChatMessage[] | null; // chat messages, for the quote source labels
  onJumpToMessage?: (messageId: string) => void; // clicking a source tag scrolls the chat to that message
}

function summarise(items: DecisionItem[]): string {
  const count = (st: string) => items.filter((d) => d.applies && (st === "unclear" ? d.status === "unclear" || d.status === "conflict" : d.status === st)).length;
  const parts = [
    [count("confirmed"), "confirmed"],
    [count("unclear"), "unclear"],
    [count("missing"), "missing"],
    [items.filter((d) => !d.applies).length, "not applicable"],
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
  messages = null,
  onJumpToMessage,
}: ReviewPanelProps) {
  const orderedDecisions = DECISIONS.map((meta) =>
    decisions.find((item) => item.key === meta.key),
  ).filter((item): item is DecisionItem => item !== undefined);

  // Group by what needs attention: blockers first, then other open points, confirmed folded away.
  const isOpen = (d: DecisionItem) => d.applies && d.status !== "confirmed";
  const blockers = orderedDecisions.filter((d) => isOpen(d) && blocksStart(d.key));
  const otherOpen = orderedDecisions.filter((d) => isOpen(d) && !blocksStart(d.key));
  const settled = orderedDecisions.filter((d) => !isOpen(d));
  const [expanded, setExpanded] = useState<boolean>(false);
  const showSettled = expanded || settled.some((d) => d.key === selectedDecisionKey);

  const renderList = (items: DecisionItem[]) => (
    <ul className="space-y-2.5">
      {items.map((decision) => (
        <li key={decision.key}>
          <DecisionCard
            decision={decision}
            isSelected={selectedDecisionKey === decision.key}
            onSelect={onSelectDecision}
            onAnswer={onAnswer}
            onInclude={onInclude}
            messages={messages}
            onJumpToMessage={onJumpToMessage}
          />
        </li>
      ))}
    </ul>
  );

  const markerState = scopeMarkerState(
    orderedDecisions.filter((d) => d.applies && isChangedLater(d)).length,
    orderedDecisions.filter(isOpen).length,
  );

  return (
    <div className="relative mt-10 rounded-xl border border-slate-200 bg-white p-5">
      <ScopeMarker state={markerState} score={readiness.weighted} className="absolute -top-[34px] right-6" />
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
        <h2 className="text-base font-semibold text-slate-900">
          9 Project Decisions
        </h2>
        <span className="text-sm font-medium text-slate-700">
          {readiness.confirmed} / {readiness.total} &middot; {readiness.weighted} / 100
        </span>
      </div>

      {blockers.length > 0 ? (
        <section className="mt-4" aria-labelledby="group-blockers">
          <h3 id="group-blockers" className="mb-2 text-sm font-semibold text-red-700">
            Blocks the start ({blockers.length})
          </h3>
          {renderList(blockers)}
        </section>
      ) : null}

      {otherOpen.length > 0 ? (
        <section className="mt-5" aria-labelledby="group-open">
          <h3 id="group-open" className="mb-2 text-sm font-semibold text-slate-800">
            Still open ({otherOpen.length})
          </h3>
          {renderList(otherOpen)}
        </section>
      ) : null}

      {blockers.length === 0 && otherOpen.length === 0 ? (
        <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-900">
          Nothing left open. Every decision is confirmed.
        </p>
      ) : null}

      {settled.length > 0 ? (
        <section className="mt-5">
          <button
            type="button"
            aria-expanded={showSettled}
            onClick={() => setExpanded((v) => !v)}
            className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <span>
              {settled.some((d) => !d.applies) ? `Settled (${summarise(settled)})` : `Confirmed (${settled.length})`}
            </span>
            <span aria-hidden="true" className="text-slate-500">
              {showSettled ? "Hide" : "Show"}
            </span>
          </button>
          {showSettled ? <div className="mt-2.5">{renderList(settled)}</div> : null}
        </section>
      ) : null}
    </div>
  );
}