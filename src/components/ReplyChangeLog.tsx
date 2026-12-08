"use client";

// Reply change log: what each applied client reply changed, what is still open,
// and how the readiness score moved (the "+N pts" moment).

import { DECISION_BY_KEY } from "@/engine";
import type { ReplyRound, ReplyUpdateKind } from "@/lib/types";

interface ReplyChangeLogProps {
  changeLog: ReplyRound[];
}

const KIND_LABEL: Record<ReplyUpdateKind, { label: string; className: string }> = {
  answered: { label: "Answered", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  stillVague: { label: "Still vague", className: "border-yellow-200 bg-yellow-50 text-yellow-800" },
  conflict: { label: "Conflict", className: "border-red-200 bg-red-50 text-red-800" },
  newScope: { label: "New scope", className: "border-slate-300 bg-slate-100 text-slate-800" },
};

export function scoreDelta(round: ReplyRound): number {
  return round.scoreAfter.weighted - round.scoreBefore.weighted;
}

export function DeltaPill({ delta }: { delta: number }) {
  const sign = delta > 0 ? "+" : "";
  const tone =
    delta > 0
      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
      : delta < 0
        ? "border-red-300 bg-red-50 text-red-800"
        : "border-slate-300 bg-slate-50 text-slate-700";
  return (
    <span className={`unvague-pop inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-bold ${tone}`}>
      {sign}
      {delta} pts
    </span>
  );
}

export function ReplyChangeLog({ changeLog }: ReplyChangeLogProps) {
  if (changeLog.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="border-b border-slate-100 pb-3">
        <h2 className="text-base font-semibold text-slate-900">Reply change log</h2>
        <p className="text-xs text-slate-600">
          Every change comes from the client&apos;s own words in the reply.
        </p>
      </div>

      <ol className="mt-4 space-y-5">
        {[...changeLog].reverse().map((round) => (
          <li key={round.round}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">Reply {round.round}</span>
              <span className="text-sm text-slate-700">
                {round.scoreBefore.confirmed} / {round.scoreBefore.total} &rarr; {round.scoreAfter.confirmed} /{" "}
                {round.scoreAfter.total} decisions &middot; {round.scoreBefore.weighted} &rarr; {round.scoreAfter.weighted} / 100
              </span>
              <DeltaPill delta={scoreDelta(round)} />
            </div>

            <ul className="mt-3 space-y-2">
              {round.changes.map((change, index) => {
                const kind = KIND_LABEL[change.kind];
                return (
                  <li key={`${change.key ?? "scope"}-${index}`} className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">{change.label}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${kind.className}`}>
                        {kind.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {change.from} <span aria-hidden="true">&rarr;</span>
                      <span className="sr-only">changed to</span> <span className="font-medium text-slate-800">{change.to}</span>
                    </p>
                    <p className="mt-1 text-sm italic text-slate-700">&ldquo;{change.quote.text}&rdquo;</p>
                  </li>
                );
              })}
            </ul>

            {round.stillOpen.length > 0 ? (
              <p className="mt-3 rounded-md border border-yellow-200 bg-yellow-50 px-3 py-2 text-xs text-yellow-900">
                <span className="font-semibold">Still To be confirmed:</span>{" "}
                {round.stillOpen.map((key) => DECISION_BY_KEY[key].label).join(" · ")}
              </p>
            ) : (
              <p className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                Nothing left to confirm.
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
