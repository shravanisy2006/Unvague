"use client";

// Assumption trap comparison toggle (B11): contrasts a guessing AI's invented brief against Unvague's safe brief for the cafe sample.

import {
  ASSUMPTION_TRAP_TITLE,
  ASSUMPTION_TRAP_WARNING,
  assumptionTrapCafe,
} from "@/data/assumptionTrap";

interface AssumptionTrapToggleProps {
  showTrap: boolean;
  onToggle: (showTrap: boolean) => void;
}

export function AssumptionTrapToggle({
  showTrap,
  onToggle,
}: AssumptionTrapToggleProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Demo comparison
          </p>
          <p className="text-xs text-slate-500">
            Compare Unvague&apos;s evidence-only brief with what a typical guessing AI invents.
          </p>
        </div>

        <div
          role="group"
          aria-label="Compare brief modes"
          className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5"
        >
          <button
            type="button"
            aria-pressed={!showTrap}
            onClick={() => onToggle(false)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
              !showTrap
                ? "bg-slate-900 text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            Unvague&apos;s safe brief
          </button>
          <button
            type="button"
            aria-pressed={showTrap}
            onClick={() => onToggle(true)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 ${
              showTrap
                ? "bg-red-600 text-white"
                : "text-red-700 hover:bg-red-50"
            }`}
          >
            What a guessing AI would write
          </button>
        </div>
      </div>

      {showTrap ? (
        <section
          aria-label="Assumption trap example"
          className="rounded-xl border-2 border-red-400 bg-red-50/40 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-red-200 pb-3">
            <div>
              <h2 className="text-base font-semibold text-red-950">
                {ASSUMPTION_TRAP_TITLE}
              </h2>
              <p className="mt-1 text-xs font-medium text-red-800">
                {ASSUMPTION_TRAP_WARNING}
              </p>
            </div>
            <span className="rounded-full border border-red-300 bg-red-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-red-900">
              Do not trust &middot; Never exported
            </span>
          </div>

          <ul className="mt-4 space-y-3">
            {assumptionTrapCafe.map((field) => (
              <li
                key={field.key}
                className="rounded-lg border border-red-200 bg-white p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {field.label}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                      field.guessed
                        ? "border-red-300 bg-red-50 text-red-800"
                        : "border-emerald-300 bg-emerald-50 text-emerald-800"
                    }`}
                  >
                    {field.guessed ? "Guessed — not said" : "Stated"}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">
                  {field.value}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {field.why}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}