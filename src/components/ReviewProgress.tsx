"use client";

// What is happening while a live review runs. Only the AI step takes time; the
// checks after it run in a fraction of a second, so they tick off together at the end.
// The "backup model" line appears after 7 seconds because that is when the server
// really does start asking the backup model as well.

import { useEffect, useState } from "react";

export function ReviewProgress({ masked }: { masked: boolean }) {
  const [seconds, setSeconds] = useState<number>(0);
  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const steps: { label: string; state: "done" | "active" | "next" }[] = [
    { label: masked ? "Hiding emails and phone numbers" : "Preparing the message", state: "done" },
    {
      label:
        seconds >= 7
          ? `The AI is reading the message (${seconds} s; Google is slow right now, so a faster backup model is also working on it)`
          : `The AI is reading the message (${seconds} s)`,
      state: "active",
    },
    { label: "Checking every quote word for word against the message", state: "next" },
    { label: "Building the 9 decisions, questions and brief", state: "next" },
  ];

  return (
    <ol role="status" aria-live="polite" className="mt-4 space-y-1.5 rounded-xl bg-[#fafaf9] px-4 py-3 text-sm ring-1 ring-black/5">
      {steps.map((s) => (
        <li key={s.state + s.label.slice(0, 12)} className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
              s.state === "done" ? "bg-emerald-500" : s.state === "active" ? "animate-pulse bg-[#0b0b0c]" : "bg-black/15"
            }`}
          />
          <span className={s.state === "next" ? "text-black/60" : "text-[#0b0b0c]"}>
            {s.label}
            <span className="sr-only">{s.state === "done" ? " (done)" : s.state === "active" ? " (in progress)" : " (next)"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
