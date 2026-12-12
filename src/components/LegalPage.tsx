// Shared layout for the Privacy and Terms pages: plain, readable, no tracking.

import Link from "next/link";
import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="min-h-screen bg-white px-5 py-12 sm:py-16">
      <article className="mx-auto max-w-2xl text-[15px] leading-relaxed text-slate-800 [&_a]:font-medium [&_a]:text-[#0b0b0c] [&_a]:underline [&_h2]:mt-9 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#0b0b0c] [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        <Link href="/" className="text-sm no-underline">
          ← Back to Unvague
        </Link>
        <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-[#0b0b0c]">{title}</h1>
        <p className="!mt-2 text-sm text-slate-600">Last updated {updated}</p>
        {children}
      </article>
    </main>
  );
}
