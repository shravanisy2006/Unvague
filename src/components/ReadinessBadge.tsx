"use client";

// Displays the Brief Readiness score (B3) with an animated transition and a hover/tap weights breakdown popover.

import { useEffect, useId, useRef, useState } from "react";
import { DECISIONS } from "@/engine";
import type { DecisionItem, Readiness } from "@/lib/types";

interface ReadinessBadgeProps {
  readiness: Readiness;
  decisions?: DecisionItem[];
}

export function ReadinessBadge({ readiness, decisions }: ReadinessBadgeProps) {
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();

  const isOpen = pinnedOpen || hovered;

  useEffect(() => {
    if (!pinnedOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setPinnedOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPinnedOpen(false);
        setHovered(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [pinnedOpen]);

  const notApplicableKeys = new Set(
    (decisions ?? []).filter((d) => !d.applies).map((d) => d.key),
  );

  return (
    <div
      ref={containerRef}
      className="relative inline-block self-start sm:self-auto"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={popoverId}
        onClick={() => setPinnedOpen((prev) => !prev)}
        aria-label={`Brief readiness ${readiness.weighted} out of 100, ${readiness.confirmed} of ${readiness.total} decisions confirmed. Show score weights.`}
        className="group flex items-center gap-3 rounded-full bg-white px-4 py-1.5 text-left ring-1 ring-black/10 transition-colors hover:ring-black/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
      >
        <span className="font-mono text-[10px] uppercase leading-tight tracking-[0.14em] text-black/50">
          Brief
          <br />
          readiness
        </span>
        <span
          key={`${readiness.confirmed}-${readiness.total}-${readiness.weighted}`}
          className="animate-score-pop font-display text-2xl font-extrabold tabular-nums tracking-tight text-[#0b0b0c]"
        >
          {readiness.weighted}
          <span className="text-sm font-semibold text-black/40">/100</span>
        </span>
        <span className="hidden flex-col gap-1 sm:flex">
          <span className="text-[11px] font-medium text-black/60">
            {readiness.confirmed} of {readiness.total} confirmed
          </span>
          <span aria-hidden="true" className="h-1.5 w-24 overflow-hidden rounded-full bg-black/10">
            <span
              className="block h-full rounded-full bg-[#0b0b0c] transition-all duration-500 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, readiness.weighted))}%` }}
            />
          </span>
        </span>
      </button>

      {isOpen ? (
        <div
          id={popoverId}
          role="region"
          aria-label="Decision weights"
          className="absolute right-0 z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Decision weights (100 total)
            </h3>
            {pinnedOpen ? (
              <button
                type="button"
                onClick={() => {
                  setPinnedOpen(false);
                  setHovered(false);
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            ) : null}
          </div>

          <ul className="mt-2.5 space-y-1.5 text-xs">
            {DECISIONS.map((item) => {
              const excluded = notApplicableKeys.has(item.key);
              return (
                <li
                  key={item.key}
                  className={`flex items-center justify-between gap-2 ${
                    excluded ? "text-slate-400 line-through" : "text-slate-700"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {item.weight}
                  </span>
                </li>
              );
            })}
          </ul>

          <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
            Not applicable items are left out.
          </p>
        </div>
      ) : null}
    </div>
  );
}
