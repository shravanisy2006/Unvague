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
        className="group flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Brief Readiness
          </span>
          <span className="text-xs font-medium text-indigo-700 group-hover:underline">
            Score weights
          </span>
        </div>

        <div
          key={`${readiness.confirmed}-${readiness.total}-${readiness.weighted}`}
          className="animate-score-pop text-base font-bold tabular-nums text-slate-950 sm:text-lg"
        >
          {readiness.confirmed} / {readiness.total} decisions confirmed · {readiness.weighted} / 100
        </div>

        <div
          aria-hidden="true"
          className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
        >
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, readiness.weighted))}%` }}
          />
        </div>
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
