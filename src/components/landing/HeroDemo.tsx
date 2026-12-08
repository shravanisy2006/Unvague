"use client";

// Hero line: a vague client message with its vague phrases out of focus. One by one each
// phrase sharpens and shows the question that would settle it. Plays once, quickly,
// then stays sharp; with reduced motion every phrase is shown in focus at once.

import { useEffect, useRef, useState } from "react";
import { useInView } from "./useInView";

type Part = string | { word: string; ask: string; after?: string };

const LINE: Part[] = [
  "Need a ",
  { word: "good platform", ask: "a website, an app, or both?" },
  " for our launch. Keep it ",
  { word: "user-friendly", ask: "for whom? an example?" },
  ", just ",
  { word: "the basics", ask: "which features exactly?" },
  ". Can you finish it ",
  { word: "quickly", ask: "by which date?", after: "?" },
];

const VAGUE_COUNT = LINE.filter((p) => typeof p !== "string").length;
// Position of each vague word among the vague words (or -1 for plain text).
const VAGUE_INDEX: number[] = LINE.map((p, i) =>
  typeof p === "string" ? -1 : LINE.slice(0, i).filter((q) => typeof q !== "string").length,
);
const STEP_MS = 450;
const START_MS = 300;

export function HeroDemo() {
  // -1 = all blurred; 0..n-1 = words up to that one are in focus
  const [step, setStep] = useState<number>(-1);
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => setStep(VAGUE_COUNT), 0);
      return () => window.clearTimeout(t);
    }
    if (!inView || step >= VAGUE_COUNT) return; // runs once, only while visible
    const t = window.setTimeout(
      () => setStep((s) => Math.min(s + 1, VAGUE_COUNT)),
      step < 0 ? START_MS : STEP_MS,
    );
    return () => window.clearTimeout(t);
  }, [inView, step]);

  const focused = Math.min(step, VAGUE_COUNT - 1);

  return (
    <figure ref={ref} className="w-full">
      <p
        aria-label="Need a good platform for our launch. Keep it user-friendly, just the basics. Can you finish it quickly?"
        className="font-display text-[1.65rem] font-medium leading-[2.4] tracking-tight text-[#0b0b0c] sm:text-4xl sm:leading-[2.2]"
      >
        {LINE.map((part, i) => {
          if (typeof part === "string") {
            return (
              <span key={i} aria-hidden="true" className="text-[#0b0b0c]/45">
                {part}
              </span>
            );
          }
          const vagueIndex = VAGUE_INDEX[i];
          const inFocus = vagueIndex <= focused;
          const isCurrent = vagueIndex === focused && step < VAGUE_COUNT;
          return (
            <span key={i} aria-hidden="true" className="relative inline-block whitespace-nowrap leading-[1.15]">
              <span className="relative inline-block">
                <span
                  className={`relative z-10 transition-[filter,opacity] duration-300 ease-out ${
                    inFocus ? "opacity-100 blur-0" : "opacity-60 blur-[5px]"
                  }`}
                >
                  {part.word}
                </span>
                <span
                  className={`absolute inset-x-[-0.1em] bottom-[0.12em] z-0 h-[0.38em] origin-left bg-[#ffe14d] transition-transform duration-500 ease-out ${
                    inFocus ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </span>
              {part.after ? <span className="text-[#0b0b0c]/45">{part.after}</span> : null}
              <span
                className={`absolute left-0 top-full mt-1 whitespace-nowrap font-mono text-[11px] font-medium tracking-normal transition-all duration-500 sm:text-xs ${
                  inFocus ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
                } ${isCurrent ? "text-[#0b0b0c]" : "text-[#0b0b0c]/60"}`}
              >
                &rarr; {part.ask}
              </span>
            </span>
          );
        })}
      </p>
      <figcaption className="sr-only">
        Unvague marks the vague phrases good platform, user-friendly, the basics and quickly, and turns each into a question for the client.
      </figcaption>
    </figure>
  );
}