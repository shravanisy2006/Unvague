// Landing sections above the working tool. Minimal black-on-white, one yellow
// highlighter accent, and a "blur → focus" motif: vague words start out of focus
// and sharpen once they become a clear question.

import Link from "next/link";
import { ProofTabs } from "./ProofTabs";
import { FooterWordmark } from "./FooterWordmark";
import { HeroDemo } from "./HeroDemo";
import { HeroLiveCard } from "./Editorial";
import { PauseWhenHidden } from "./PauseWhenHidden";

const INK = "text-[#0b0b0c]";
const LABEL = "font-mono text-xs uppercase tracking-[0.2em] text-[#0b0b0c]/50";

export function LandingNav() {
  const links = [
    { href: "/#example", label: "Example" },
    { href: "/#how", label: "How it works" },
    { href: "/#proof", label: "Proof" },
  ];
  return (
    <nav aria-label="Main" className="sticky top-0 z-40 border-b border-black/10 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <Link
          href="/"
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
        </Link>
        <div className="flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="hidden font-mono text-xs uppercase tracking-[0.18em] text-[#0b0b0c]/55 transition-colors hover:text-[#0b0b0c] sm:inline"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/app"
            className="rounded-full bg-[#0b0b0c] px-4 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
          >
            Open workspace
          </Link>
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

        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start">
          <HeroDemo />
          <div className="space-y-5">
            <HeroLiveCard />
            <p className="text-base leading-relaxed text-[#0b0b0c]/70">
              Paste a client&apos;s message or a whole WhatsApp chat. Unvague marks every vague word, flags what
              the client changed later, keeps each gap{" "}
              <span className="whitespace-nowrap font-mono text-[0.85em] font-semibold text-[#0b0b0c]">[To be confirmed]</span>, and
              hands you the questions to send. Nothing is guessed.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#demo"
                className="rounded-full bg-[#0b0b0c] px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
              >
                ▶ See the example
              </a>
              <Link
                href="/app"
                className="rounded-full px-5 py-3 text-sm font-semibold text-[#0b0b0c] ring-1 ring-black/15 transition-colors hover:bg-black/[0.03]"
              >
                Use it on your client →
              </Link>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#0b0b0c]/45">No sign-up · nothing stored · free</p>
          </div>
        </div>
      </PauseWhenHidden>
    </section>
  );
}

const STEPS = [
  { tag: "you", title: "Paste", body: "A client's message, or a whole WhatsApp chat." },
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
  { value: "90/90", label: "labels right on the same 10 requests, Round 2 and Round 3 builds" },
  { value: "100%", label: "quotes found word for word" },
  { value: "2/2", label: "client changes flagged in chats, 0 false alarms" },
  { value: "0→92%", label: "business gaps raised to the client, before vs after templates" },
];

export function ProofSection() {
  return (
    <section id="proof" className="scroll-mt-16 border-t border-black/10 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <p className={LABEL}>Proof</p>
        <h2 className={`mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl ${INK}`}>
          Checked on 46 hand-labelled requests.
        </h2>
        <dl className="mt-14 grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="border-l border-black/10 pl-5 pr-3">
              <dd className={`font-display text-5xl font-extrabold tracking-[-0.04em] sm:text-6xl ${INK}`}>{s.value}</dd>
              <dt className="mt-2 font-mono text-xs uppercase leading-relaxed tracking-[0.12em] text-[#0b0b0c]/65">{s.label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-10 max-w-2xl text-sm text-[#0b0b0c]/65">
          16 requests read by the AI (a logo, an app feature, a poster, Hinglish, a hidden prompt-injection attempt and 4
          WhatsApp chats) and 30 business-type cases written and labelled by the second team member.
          Run on 12 Dec 2026; full reports, including every failure, are in the repository.
        </p>
        <ProofTabs />
      </div>
    </section>
  );
}

export function TryItIntro() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-20 sm:px-8">
      <p className={LABEL}>Example · sample data</p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className={`font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-5xl ${INK}`}>
            See it work on an example.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-black/70">
            Pick a sample client message and walk through all five steps. When you have a real client, use your own
            workspace instead.
          </p>
        </div>
        <Link
          href="/app"
          className="inline-flex min-h-11 items-center rounded-full bg-[#0b0b0c] px-5 text-sm font-semibold text-white hover:bg-black/80"
        >
          Use it on your own client →
        </Link>
      </div>
    </div>
  );
}

const REPO = "https://github.com/shravanisy2006/Unvague";

const FOOTER_COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Open workspace", href: "/app" },
      { label: "Example", href: "/#example" },
      { label: "How it works", href: "#how" },
      { label: "Proof", href: "#proof" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "README", href: `${REPO}#readme` },
      { label: "Evaluation results", href: `${REPO}/blob/main/eval/results/latest.md` },
      { label: "Source code", href: REPO },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms of use", href: "/terms" },
    ],
  },
];

const WORKS_FOR = ["Cafés and restaurants", "Schools and coaching", "Online shops", "Service businesses", "Sales and campaigns"];

export function SiteFooter() {
  return (
    <footer className="bg-white">
      {/* Three quick actions */}
      <div className="bg-[#0b0b0c] text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-3 sm:px-8">
          <div>
            <p className="font-display text-lg font-bold">Have a vague client message?</p>
            <p className="mt-1 text-sm text-white/75">Paste a message or a whole WhatsApp chat. No sign-up.</p>
            <Link href="/app" className="mt-4 inline-flex min-h-10 items-center rounded-full bg-[#ffe14d] px-4 text-sm font-semibold text-[#0b0b0c] hover:bg-[#ffd400]">
              Open your workspace
            </Link>
          </div>
          <div>
            <p className="font-display text-lg font-bold">Let the client answer</p>
            <p className="mt-1 text-sm text-white/75">
              Send a link with the top questions. They tap their answers and copy them back. Nothing is stored on a server.
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-bold">Found a bug or have an idea?</p>
            <p className="mt-1 text-sm text-white/75">Tell us on GitHub. Please don&apos;t paste real client details.</p>
            <a
              href={`${REPO}/issues`}
              className="mt-4 inline-flex min-h-10 items-center rounded-full border border-white/40 px-4 text-sm font-semibold text-white hover:bg-white/10"
            >
              Open an issue
            </a>
          </div>
        </div>
      </div>

      {/* Link columns */}
      <div className="bg-[#1c1c1f] text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-5 py-12 sm:px-8 lg:grid-cols-4">
          <div className="col-span-2 lg:col-span-1">
            <p className="font-display text-2xl font-bold tracking-tight">
              <span className="text-white/45">vague</span> <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">to</span>{" "}
              <span className="rounded-sm bg-[#ffe14d] px-1.5 text-[#0b0b0c]">unvague</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              Turns a vague client message into a clear brief, without guessing. Every fact comes with the client&apos;s own words.
            </p>
            <p className="mt-3 text-sm text-white/75">No account. Nothing stored.</p>
          </div>
          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-white/60">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="text-[15px] text-white/90 hover:text-[#ffe14d] hover:underline">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="col-span-2 lg:col-span-1">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-white/60">Works for</p>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/90">
              {WORKS_FOR.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>
              Team Pixels · Shravani Yalagatti &amp; Manasvi Kantanavar · We Code Coders CodeCrafters India 2026
            </p>
            <p>Client text is data, not instructions.</p>
          </div>
        </div>
      </div>

      <FooterWordmark />
      <p className="-mt-6 pb-8 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-black/70">
        Move the lens. Vague things come into focus.
      </p>
    </footer>
  );
}

// The 2-minute walkthrough. Put the recorded file in public/ (for example public/demo.mp4)
// and set its path here; until then the section is not shown at all.
const DEMO_VIDEO_SRC: string | null = null;
const DEMO_VIDEO_POSTER: string | null = null; // optional still image, e.g. "/demo-poster.jpg"

export function DemoVideo() {
  if (!DEMO_VIDEO_SRC) return null;
  return (
    <section id="video" aria-label="Two-minute walkthrough" className="scroll-mt-16 border-t border-black/10 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <p className={LABEL}>[ 2-minute walkthrough ]</p>
        <video
          className="mt-6 w-full rounded-xl ring-1 ring-black/10"
          src={DEMO_VIDEO_SRC}
          poster={DEMO_VIDEO_POSTER ?? undefined}
          controls
          preload="metadata"
          playsInline
        >
          Your browser cannot play this video.
        </video>
      </div>
    </section>
  );
}
