"use client";

// Horizontal track for the story: chapters sit side by side and snap into place.
// Arrow buttons move one chapter at a time; touch, trackpad and the keyboard scroll it too.

import { useEffect, useRef, useState, type ReactNode } from "react";

export function StoryTrack({ children, count }: { children: ReactNode; count: number }) {
  const ref = useRef<HTMLOListElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const card = el.querySelector("li");
      if (!card) return;
      const step = card.getBoundingClientRect().width + 16; // card width + gap
      setIndex(Math.min(count - 1, Math.round(el.scrollLeft / step)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [count]);

  function go(dir: 1 | -1) {
    const el = ref.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: reduce ? "auto" : "smooth" });
  }

  const btn =
    "grid h-11 w-11 place-items-center rounded-full border border-black/15 bg-white text-lg text-[#0b0b0c] transition-colors hover:bg-black/[0.04] disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]";

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-black/70" aria-live="polite">
          Chapter {index + 1} of {count}
        </p>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => go(-1)} disabled={index === 0} aria-label="Previous chapter">
            ←
          </button>
          <button type="button" className={btn} onClick={() => go(1)} disabled={index === count - 1} aria-label="Next chapter">
            →
          </button>
        </div>
      </div>
      <div aria-hidden="true" className="mt-4 h-1 w-full rounded-full bg-black/[0.07]">
        <div
          className="h-1 rounded-full bg-[#0b0b0c] transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${((index + 1) / count) * 100}%` }}
        />
      </div>
      <ol
        ref={ref}
        tabIndex={0}
        aria-label="The story, one chapter at a time"
        className="-mx-5 mt-6 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-smooth px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden motion-reduce:scroll-auto sm:-mx-8 sm:scroll-px-8 sm:px-8 focus-visible:outline-none"
      >
        {children}
      </ol>
    </div>
  );
}
