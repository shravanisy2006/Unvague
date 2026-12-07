"use client";

// Deliverables checklist (B7) grouped by lifecycle phase with blocked-item styling.

import { PHASE_LABEL, TO_BE_CONFIRMED } from "@/engine";
import type { ChecklistItem, Phase } from "@/lib/types";

interface ChecklistEditorProps {
  checklist: ChecklistItem[];
  onTick: (id: string, done: boolean) => void;
}

const PHASE_ORDER: Phase[] = ["before", "during", "handoff"];

export function ChecklistEditor({ checklist, onTick }: ChecklistEditorProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="border-b border-slate-100 pb-3">
        <h2 className="text-base font-semibold text-slate-900">Deliverables Checklist</h2>
        <p className="text-xs text-slate-500">
          Track readiness across kickoff, build, and handoff.
        </p>
      </div>

      <div className="mt-4 space-y-5">
        {PHASE_ORDER.map((phase) => {
          const items = checklist.filter((item) => item.phase === phase);
          if (items.length === 0) return null;

          return (
            <div key={phase}>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {PHASE_LABEL[phase]}
              </h3>
              <ul className="mt-2 space-y-2">
                {items.map((item) => (
                  <li key={item.id}>
                    <label
                      className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-sm transition-colors ${
                        item.blocked
                          ? "border-slate-200 bg-slate-50 text-slate-400"
                          : "cursor-pointer border-slate-200 bg-white text-slate-800 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={item.done}
                        disabled={item.blocked && !item.done}
                        title={item.blocked && !item.done ? "Confirm this decision first" : undefined}
                        onChange={(event) => onTick(item.id, event.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className={item.done ? "line-through text-slate-400" : ""}>
                        {item.text}
                        {item.blocked && !item.text.includes(TO_BE_CONFIRMED) ? (
                          <span className="ml-1.5 text-xs font-normal text-slate-400">
                            (waiting for confirmation)
                          </span>
                        ) : null}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}