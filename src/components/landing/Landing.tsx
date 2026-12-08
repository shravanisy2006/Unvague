// Landing sections above the working tool. Minimal black-on-white, one yellow
// highlighter accent, and a "blur → focus" motif: vague words start out of focus
// and sharpen once they become a clear question.

import { FooterWordmark } from "./FooterWordmark";
import { HeroDemo } from "./HeroDemo";
import { PauseWhenHidden } from "./PauseWhenHidden";

const INK = "text-[#0b0b0c]";
const LABEL = "font-mono text-xs uppercase tracking-[0.2em] text-[#0b0b0c]/50";

export function LandingNav() {
  const links = [
    { href: "#how", label: "How it works" },
    { href: "#proof", label: "Proof" },
    { href: "#story", label: "Story" },
  ];
  return (
    <nav aria-label="Main" className="sticky top-0 z-40 border-b border-black/5 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <a
          href="#top"
          aria-label="Unvague: vague to unvague"
          className={`logo-link flex items-baseline gap-2 font-display text-xl font-bold tracking-tight ${INK}`}
        >
          <span aria-hidden="true" className="logo-vague inline-block text-black/70">
            vague
          </span>
          <span aria-hidden="true" className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-black/70">
            to
          </span>
          <span aria-hidden="true" className="relative inline-block">
            <span className="relative z-10">unvague</span>
            <span className="logo-mark absolute inset-x-[-0.12em] bottom-[0.06em] z-0 h-[0.45em] origin-left bg-[#ffe14d]" />
          </span>
        </a>
        <div className="flex items-center gap-6">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="hidden font-mono text-xs uppercase tracking-[0.18em] text-[#0b0b0c]/55 transition-colors hover:text-[#0b0b0c] sm:inline"
            >
              {l.label}
            </a>
          ))}
          <a
            href="#try"
            className="rounded-full bg-[#0b0b0c] px-4 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
          >
            Try it
          </a>
        </div>
      </div>
    </nav>
  );
}

export function Hero() {
  return (
    <section id="top" className="bg-white">
      <PauseWhenHidden className="mx-auto max-w-6xl px-5 pb-24 pt-20 sm:px-8 sm:pt-28">
        <p className={LABEL}>[ project brief review ]</p>
        <h1 className={`mt-6 font-display text-[clamp(3.2rem,9vw,8.5rem)] font-extrabold leading-[0.88] tracking-[-0.045em] ${INK}`}>
          <span className="blur-breathe inline-block">Vague</span> in.
          <br />
          <span className="relative inline-block">
            <span className="relative z-10">Clear</span>
            <span aria-hidden="true" className="absolute inset-x-[-0.04em] bottom-[0.08em] z-0 h-[0.3em] bg-[#ffe14d]" />
          </span>{" "}
          brief out.
        </h1>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_20rem] lg:items-end">
          <HeroDemo />
          <div className="space-y-5">
            <p className="text-base leading-relaxed text-[#0b0b0c]/70">
              Paste a client&apos;s message. Unvague marks every vague word, keeps each gap{" "}
              <span className="whitespace-nowrap font-mono text-[0.85em] font-semibold text-[#0b0b0c]">[To be confirmed]</span>, and
              hands you the questions to send. Nothing is guessed.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#try"
                className="rounded-full bg-[#0b0b0c] px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
              >
                Try the café example
              </a>
              <a
                href="#how"
                className="rounded-full px-5 py-3 text-sm font-semibold text-[#0b0b0c] ring-1 ring-black/15 transition-colors hover:bg-black/[0.03]"
              >
                How it works
              </a>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0b0b0c]/45">No sign-up · nothing stored · free</p>
          </div>
        </div>
      </PauseWhenHidden>
    </section>
  );
}

const STEPS = [
  { tag: "you", title: "Paste", body: "One message from WhatsApp or email." },
  { tag: "ai", title: "Read", body: "Gemini sorts it into 9 decisions, each with the client's exact words." },
  { tag: "code", title: "Check", body: "Every quote must exist word for word. A vague word blocks “confirmed”." },
  { tag: "you", title: "Send", body: "Copy the questions, paste the reply back, download the kickoff PDF." },
];

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 border-t border-black/10 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <p className={LABEL}>How it works</p>
        <h2 className={`mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl ${INK}`}>
          AI reads. <span className="relative inline-block"><span className="relative z-10">Code decides.</span><span aria-hidden="true" className="absolute inset-x-0 bottom-[0.08em] z-0 h-[0.3em] bg-[#ffe14d]" /></span>
        </h2>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-[#0b0b0c]/65">
          Only one step uses AI. Plain, tested code checks every claim against the client&apos;s words, and it can only
          lower the AI&apos;s confidence, never raise it.
        </p>
        <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-black/10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="bg-white p-6">
              <span className="font-mono text-xs text-[#0b0b0c]/45">
                0{i + 1} / {s.tag}
              </span>
              <h3 className={`mt-6 font-display text-3xl font-bold tracking-tight ${INK}`}>{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#0b0b0c]/65">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const STATS = [
  { value: "100%", label: "quotes found word for word" },
  { value: "0", label: "gaps shown as settled" },
  { value: "0", label: "hidden instructions followed" },
  { value: "3.5s", label: "average per request" },
];

export function ProofSection() {
  return (
    <section id="proof" className="scroll-mt-16 border-t border-black/10 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <p className={LABEL}>Proof</p>
        <h2 className={`mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl ${INK}`}>
          10 hand-labelled requests. 90 of 90 labels right.
        </h2>
        <dl className="mt-14 grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="border-l border-black/10 pl-5">
              <dd className={`font-display text-6xl font-extrabold tracking-[-0.04em] sm:text-7xl ${INK}`}>{s.value}</dd>
              <dt className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-[#0b0b0c]/50">{s.label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-10 max-w-2xl text-sm text-[#0b0b0c]/50">
          Includes a logo, an app feature, a poster, Hinglish, a self-contradicting request and a hidden prompt-injection
          attempt. Run on 7 Dec 2026; full report in the repository.
        </p>
      </div>
    </section>
  );
}

export function TryItIntro() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-20 sm:px-8">
      <p className={LABEL}>Try it · no sign-up</p>
      <h2 className={`mt-4 font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl ${INK}`}>
        A real café request, already reviewed.
      </h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/70">
        Follow the five steps below, or go to step 1 and paste your own client&apos;s message.
      </p>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-black/10 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-10 font-mono text-xs text-[#0b0b0c]/55 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          <span className="font-display text-sm font-bold text-[#0b0b0c]">unvague</span> · Team Pixels · Shravani Yalagatti &amp;
          Manasvi Kantanavar
        </p>
        <p className="flex flex-wrap gap-5">
          <span>Nothing stored · client text is data, not instructions</span>
          <a className="underline hover:text-[#0b0b0c]" href="https://github.com/shravanisy2006/Unvague">
            source
          </a>
        </p>
      </div>
      <FooterWordmark />
      <p className="-mt-6 pb-8 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-black/70">
        Move the lens. Vague things come into focus.
      </p>
    </footer>
  );
}
