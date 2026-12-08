"use client";

// Giant "unvague" wordmark at the bottom of the page. The letters are out of
// focus; a magnifying lens brings them into focus wherever it passes. The lens
// follows the mouse; on touch screens (or before the mouse arrives) it drifts on
// its own. With reduced motion the word is simply shown in focus.

import { useEffect, useRef } from "react";

const MAX_LENS = 88; // radius in px on wide screens

export function FooterWordmark() {
  const boxRef = useRef<HTMLDivElement>(null);
  const sharpRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const sharp = sharpRef.current;
    const ring = ringRef.current;
    if (!box || !sharp || !ring) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sharp.style.clipPath = "none";
      ring.style.display = "none";
      return;
    }

    let pointerInside = false;
    let frame = 0;
    let start = performance.now();

    const place = (x: number, y: number) => {
      const r = Math.round(Math.min(MAX_LENS, box.clientWidth * 0.11));
      sharp.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
      ring.style.width = `${r * 2}px`;
      ring.style.height = `${r * 2}px`;
      ring.style.transform = `translate(${x - r}px, ${y - r}px)`;
    };

    let visible = false;
    let lastDrift = 0;
    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver((entries) => {
            const now = entries.some((e) => e.isIntersecting);
            if (now && !visible) {
              start = performance.now();
              frame = window.requestAnimationFrame(drift);
            }
            if (!now) window.cancelAnimationFrame(frame);
            visible = now;
          })
        : null;

    const drift = (now: number) => {
      // About 30 frames a second is smooth enough for a slow drift and halves the work.
      if (!pointerInside && now - start > 10_000) return; // rest after 10 s; the mouse still moves it
      if (!pointerInside && now - lastDrift > 33) {
        lastDrift = now;
        const { width, height } = box.getBoundingClientRect();
        const t = (now - start) / 1000;
        const x = width / 2 + Math.sin(t * 0.55) * width * 0.38;
        const y = height * 0.55 + Math.sin(t * 1.1) * height * 0.12;
        place(x, y);
      }
      if (visible) frame = window.requestAnimationFrame(drift);
    };
    if (observer) observer.observe(box);
    else {
      visible = true;
      frame = window.requestAnimationFrame(drift);
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerInside = true;
      const r = box.getBoundingClientRect();
      place(e.clientX - r.left, e.clientY - r.top);
    };
    const onLeave = () => {
      pointerInside = false;
      start = performance.now();
      window.cancelAnimationFrame(frame);
      if (visible) frame = window.requestAnimationFrame(drift);
    };
    box.addEventListener("pointermove", onMove);
    box.addEventListener("pointerleave", onLeave);
    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(frame);
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const word = (
    <span className="block select-none whitespace-nowrap text-center font-display text-[25vw] font-extrabold leading-[0.8] tracking-[-0.06em] lg:text-[17rem]">
      unvague
    </span>
  );

  return (
    <div ref={boxRef} aria-hidden="true" className="relative mx-auto max-w-6xl cursor-none overflow-hidden px-2 pb-16 pt-10">
      {/* out of focus */}
      <div className="text-black/15 blur-[10px]">{word}</div>
      {/* in focus, only inside the lens */}
      <div
        ref={sharpRef}
        className="absolute inset-0 px-2 pb-16 pt-10 text-[#0b0b0c]"
        style={{ clipPath: "circle(0px at -200px -200px)" }}
      >
        {word}
      </div>
      {/* lens ring and handle */}
      <div
        ref={ringRef}
        className="pointer-events-none absolute left-0 top-0"
        style={{ width: MAX_LENS * 2, height: MAX_LENS * 2, transform: "translate(-400px, -400px)" }}
      >
        <div className="absolute inset-0 rounded-full border-[4px] border-[#0b0b0c] shadow-[inset_0_0_0_6px_rgba(255,225,77,0.55)]" />
        <div className="absolute bottom-[-24%] right-[-12%] h-[38%] w-[8%] origin-top -rotate-45 rounded-full bg-[#0b0b0c]" />
      </div>
    </div>
  );
}
