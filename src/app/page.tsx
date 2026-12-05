// Front page — starter version (milestone M1).
// Shows the café sample and its hand-written review from the shared data shape.
// Manasvi will replace this with the real front page and review screens.

import { sampleReview } from "@/data/sampleReview";
import { DECISION_BY_KEY } from "@/lib/decisions";
import { computeReadiness } from "@/lib/score";
import type { Status } from "@/lib/types";

const STATUS_STYLE: Record<Status, string> = {
  confirmed: "bg-green-100 text-green-800",
  unclear: "bg-amber-100 text-amber-800",
  missing: "bg-red-100 text-red-800",
  conflict: "bg-red-100 text-red-800",
};

export default function Home() {
  const review = sampleReview;
  const score = computeReadiness(review.decisions);

  return (
    <main className="mx-auto max-w-6xl p-6 font-sans text-slate-900">
      <h1 className="text-4xl font-bold">Unvague</h1>
      <p className="mt-1 text-lg text-slate-600">
        Paste a client&apos;s message. See what they actually said, what they didn&apos;t, and what to ask next.
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-lg border p-4">
          <h2 className="mb-2 font-semibold">Original request</h2>
          <p className="whitespace-pre-wrap">{review.request}</p>
        </section>

        <section className="rounded-lg border p-4">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-semibold">Review</h2>
            <span className="text-sm">
              Brief Readiness: <b>{score.confirmed} / {score.total}</b> · <b>{score.weighted} / 100</b>
            </span>
          </div>
          <ul className="space-y-2">
            {review.decisions.map((d) => (
              <li key={d.key} className="rounded border p-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{DECISION_BY_KEY[d.key].label}</span>
                  <span className={`rounded-full px-2 text-xs font-semibold ${STATUS_STYLE[d.status]}`}>
                    {d.status}
                  </span>
                </div>
                {d.quote ? <p className="text-sm italic">&ldquo;{d.quote.text}&rdquo;</p> : null}
                <p className="text-sm text-slate-600">{d.note}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-lg border p-4">
        <h2 className="mb-2 font-semibold">Questions to send</h2>
        <ol className="list-decimal space-y-1 pl-5">
          {review.questions.map((q) => (
            <li key={q.id}>{q.text}</li>
          ))}
        </ol>
      </section>
    </main>
  );
}
