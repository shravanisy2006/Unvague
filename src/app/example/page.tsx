// The interactive example: the same five-step tool, with sample client messages only.
// Nothing typed, nothing saved. "/example#demo" opens the WhatsApp chat sample on the review.

import type { Metadata } from "next";
import Link from "next/link";
import { UnvagueWorkspace } from "@/components/UnvagueWorkspace";
import { CTA_LABEL, LandingNav, SiteFooter } from "@/components/landing/Landing";

export const metadata: Metadata = {
  title: "Example · Unvague",
  description: "Walk through a vague client message, the questions it raises and the brief after the reply.",
};

export default function ExamplePage() {
  return (
    <div className="min-h-screen bg-[#f6f6f4]">
      <LandingNav />
      <main>
        <header className="mx-auto max-w-6xl px-4 pt-14 sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0b0b0c]/65">Example · sample data</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] text-[#0b0b0c] sm:text-5xl">
              See it work on an example.
            </h1>
            <Link
              href="/app"
              className="inline-flex min-h-12 items-center rounded-full bg-[#0b0b0c] px-6 text-sm font-semibold text-white hover:bg-black/80"
            >
              {CTA_LABEL} →
            </Link>
          </div>
        </header>
        <UnvagueWorkspace mode="example" />
      </main>
      <SiteFooter />
    </div>
  );
}
