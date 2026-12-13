// The café example on the front page: the score card in the hero (before → after the client's reply)
// and the three steps (vague message in → questions asked → clear brief out). Everything is worked out
// by the real engine from the stored café review and its sample reply; nothing is typed in by hand.

import { cafeSample, sampleReplyUpdates, sampleReview } from "@/data/sampleReview";
import { assumptionTrapCafe } from "@/data/assumptionTrap";
import {
  acceptAllReplyUpdates,
  applyDecidedReplyUpdates,
  createWorkspace,
  setPendingReply,
} from "@/engine/workspace";
import { DECISION_BY_KEY } from "@/lib/decisions";

const before = createWorkspace(sampleReview);
const after = applyDecidedReplyUpdates(acceptAllReplyUpdates(setPendingReply(before, cafeSample.reply!, sampleReplyUpdates)));

const INK = "text-[#0b0b0c]";
const STEP_LABEL = "font-mono text-[11px] uppercase tracking-[0.16em] text-[#0b0b0c]/55";

function Bar({ value, dim = false }: { value: number; dim?: boolean }) {
  return (
    <div className="mt-2 h-1.5 w-full rounded-full bg-black/[0.08]">
      <div className={`h-1.5 rounded-full ${dim ? "bg-black/35" : "bg-[#0b0b0c]"}`} style={{ width: `${value}%` }} />
    </div>
  );
}

/** Hero card: the café example's readiness before and after one client reply. */
export function HeroScoreCard() {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.35)]">
      <p className={STEP_LABEL}>Brief readiness · café example</p>
      <p className={`mt-4 font-display text-2xl font-bold tracking-tight ${INK}`}>
        {before.readiness.weighted} / 100 <span className="text-base font-semibold text-red-700">· not ready to start</span>
      </p>
      <Bar value={before.readiness.weighted} dim />
      <p className="mt-1.5 text-xs text-[#0b0b0c]/60">
        {before.readiness.confirmed} of 9 decisions in the client&apos;s own words
      </p>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0b0c]/55">After one client reply</p>
      <p className={`mt-1 font-display text-2xl font-bold tracking-tight ${INK}`}>
        {after.readiness.weighted} / 100{" "}
        <span className="rounded-full bg-[#ffe14d] px-2 py-0.5 align-middle text-sm font-semibold">
          +{after.readiness.weighted - before.readiness.weighted}
        </span>
      </p>
      <Bar value={after.readiness.weighted} />
      <p className="mt-1.5 text-xs text-[#0b0b0c]/60">
        {after.readiness.confirmed} of 9 confirmed · the rest stays To be confirmed
      </p>
    </div>
  );
}

/** The request with its vague words highlighted (positions come from the review's vague-word flags). */
function HighlightedRequest() {
  const text = before.analysis.request;
  const flags = before.analysis.vagueFlags
    .filter((f) => f.source === "request")
    .sort((a, b) => a.start - b.start);
  const parts: { t: string; vague: boolean }[] = [];
  let at = 0;
  for (const f of flags) {
    if (f.start < at) continue;
    parts.push({ t: text.slice(at, f.start), vague: false });
    parts.push({ t: text.slice(f.start, f.end), vague: true });
    at = f.end;
  }
  parts.push({ t: text.slice(at), vague: false });
  return (
    <p className="text-[15px] leading-relaxed text-[#0b0b0c]/85">
      {parts.map((p, i) =>
        p.vague ? (
          <mark key={i} className="rounded-sm bg-[#ffe14d] px-0.5 text-[#0b0b0c]">
            {p.t}
          </mark>
        ) : (
          <span key={i}>{p.t}</span>
        ),
      )}
    </p>
  );
}

export function ExampleSteps() {
  const confirmed = after.decisions.filter((d) => d.applies && d.status === "confirmed" && d.quote);
  const open = after.decisions.filter((d) => d.applies && d.status !== "confirmed");
  const guesses = assumptionTrapCafe.filter((f) => f.guessed).slice(0, 4);

  return (
    <>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#0b0b0c]/70">
        Kabir runs a small café. This is his first message, the questions it raises, and the brief after his reply.
      </p>
      <ol className="mt-12 grid gap-4 lg:grid-cols-3">
        <li className="rounded-2xl border border-black/10 bg-white p-6">
          <p className={STEP_LABEL}>01 · Vague message in</p>
          <div className="mt-4 rounded-xl bg-[#f1f1ef] p-4">
            <HighlightedRequest />
          </div>
          <p className="mt-4 text-sm text-[#0b0b0c]/70">
            {before.analysis.vagueFlags.length} vague words, {before.readiness.weighted} / 100 · not ready to start.
          </p>
        </li>
        <li className="rounded-2xl border border-black/10 bg-white p-6">
          <p className={STEP_LABEL}>02 · Questions asked</p>
          <ol className="mt-4 space-y-3">
            {before.questions.slice(0, 3).map((q, i) => (
              <li key={q.id} className="flex gap-2.5 text-sm leading-snug text-[#0b0b0c]/85">
                <span className="font-mono text-xs text-[#0b0b0c]/45">{i + 1}</span>
                <span>{q.text}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-[#0b0b0c]/70">
            {before.questions.length} in all, the ones that block the start first.
          </p>
        </li>
        <li className="rounded-2xl border border-black/10 bg-white p-6">
          <p className={STEP_LABEL}>03 · Clear brief out</p>
          <ul className="mt-4 space-y-2.5">
            {confirmed.map((d) => (
              <li key={d.key} className="text-sm leading-snug">
                <span className="font-semibold text-[#0b0b0c]">{DECISION_BY_KEY[d.key].label}</span>
                <span className="block italic text-[#0b0b0c]/70">&ldquo;{d.quote!.text}&rdquo;</span>
              </li>
            ))}
            {open.map((d) => (
              <li key={d.key} className="flex items-center justify-between gap-2 text-sm">
                <span className="font-semibold text-[#0b0b0c]/80">{DECISION_BY_KEY[d.key].label}</span>
                <span className="rounded border border-dashed border-black/30 px-1.5 font-mono text-[11px] text-[#0b0b0c]/70">
                  To be confirmed
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm font-semibold text-[#0b0b0c]">
            {before.readiness.weighted} → {after.readiness.weighted} / 100
          </p>
        </li>
      </ol>
      <p className={`mt-6 font-display text-lg font-semibold ${INK}`}>Every line traces back to a message.</p>

      <figure className="mt-14 grid gap-6 border-t border-black/10 pt-10 md:grid-cols-[1fr_1.2fr] md:items-center">
        <div>
          <p className={STEP_LABEL}>What a guessing AI writes for the same message</p>
          <ul className="mt-3 space-y-1.5">
            {guesses.map((g) => (
              <li key={g.key} className="text-[15px] text-[#0b0b0c]/55 line-through decoration-red-600/60">
                {g.label}: {g.value}
              </li>
            ))}
          </ul>
        </div>
        <blockquote className={`font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl ${INK}`}>
          &ldquo;Kabir never said any of it.&rdquo;
        </blockquote>
      </figure>
    </>
  );
}
