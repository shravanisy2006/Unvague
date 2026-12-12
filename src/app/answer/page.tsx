"use client";

// Client answer link page (/answer): decodes questions from the URL "#" hash with zero server storage.

import Link from "next/link";
import { useEffect, useState } from "react";
import { decodeAnswerLink, type DecodeResult } from "@/engine/answerLink";
import { AnswerForm } from "@/components/AnswerForm";

export default function AnswerPage() {
  const [result, setResult] = useState<DecodeResult | null>(null);

  useEffect(() => {
    let active = true;

    async function loadFromHash() {
      const decoded = await decodeAnswerLink(window.location.hash);
      if (active) setResult(decoded);
    }

    void loadFromHash();
    window.addEventListener("hashchange", loadFromHash);
    return () => {
      active = false;
      window.removeEventListener("hashchange", loadFromHash);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-[#0b0b0c]">
      <header className="border-b border-black/10 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="flex items-baseline gap-2 font-display text-lg font-bold tracking-tight text-[#0b0b0c]"
          >
            <span className="text-black/70">vague</span>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-black/70">to</span>
            <span className="relative inline-block">
              <span className="relative z-10">unvague</span>
              <span aria-hidden="true" className="absolute inset-x-[-0.1em] bottom-[0.06em] z-0 h-[0.45em] bg-[#ffe14d]" />
            </span>
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/55">
            Client reply form
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {result === null ? (
          <div className="rounded-2xl border border-black/10 bg-white p-6 text-sm text-black/70">
            Loading questions&hellip;
          </div>
        ) : !result.ok ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-900"
          >
            <p className="font-semibold">Could not open this link</p>
            <p className="mt-1">{result.error}</p>
          </div>
        ) : (
          <AnswerForm payload={result.payload} />
        )}
      </main>
    </div>
  );
}