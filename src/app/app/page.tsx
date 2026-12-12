// Your workspace: where people review their own client's message. Kept apart from the
// front-page example: it starts empty, has no samples, and saves only in this browser.

import type { Metadata } from "next";
import Link from "next/link";
import { UnvagueWorkspace } from "@/components/UnvagueWorkspace";
import { LandingNav, SiteFooter } from "@/components/landing/Landing";

export const metadata: Metadata = {
  title: "Your workspace · Unvague",
  description: "Paste your client's message or WhatsApp chat and get a clear, checked project brief.",
};

const STEPS = [
  ["1", "Paste", "the client's message, or upload a WhatsApp .txt export"],
  ["2", "Check", "what is Confirmed, Unclear, Missing or Changed"],
  ["3", "Ask", "the top questions, or send them as an answer link"],
  ["4", "Paste back", "the client's reply; it is checked the same way"],
  ["5", "Download", "the brief and the kickoff PDF"],
];

export default function WorkspacePage() {
  return (
    <div className="min-h-screen bg-[#f6f6f4]">
      <LandingNav />
      <main>
        <header className="mx-auto max-w-6xl px-4 pt-14 sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0b0b0c]/65">Your workspace</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] text-[#0b0b0c] sm:text-5xl">
              Review your client&apos;s message.
            </h1>
            <Link href="/#example" className="text-sm font-medium text-[#0b0b0c] underline underline-offset-4">
              New here? See the example first
            </Link>
          </div>
          <ol className="mt-8 grid gap-x-6 gap-y-3 border-t border-black/10 pt-5 sm:grid-cols-5">
            {STEPS.map(([n, verb, rest]) => (
              <li key={n} className="text-sm leading-snug text-[#0b0b0c]/70">
                <span className="mr-1.5 font-mono text-[11px] text-[#0b0b0c]/50">{n}</span>
                <span className="font-semibold text-[#0b0b0c]">{verb}</span> {rest}
              </li>
            ))}
          </ol>
        </header>
        <UnvagueWorkspace mode="own" />
      </main>
      <SiteFooter />
    </div>
  );
}
