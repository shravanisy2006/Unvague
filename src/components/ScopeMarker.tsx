"use client";

// ScopeMarker: a small, quiet figure that sits on the edge of a card and shows the review state at a glance.
// It is decoration only: every state it shows is also written in words on the card it sits on.

import { useEffect, useState } from "react";

export type ScopeMarkerState =
  /** Reviewing, nothing urgent. */
  | "calm"
  /** The client changed something later in the chat. */
  | "changed"
  /** Some decisions are still To be confirmed: it waits rather than guessing. */
  | "waiting";

interface ScopeMarkerProps {
  state: ScopeMarkerState;
  /** Brief Readiness (0–100). When it goes up, the figure perks up and shows the gain for a moment. */
  score?: number;
  className?: string;
}

const INK = "#0b0b0c";
const MARK = "#ffe14d";

export function ScopeMarker({ state, score, className = "" }: ScopeMarkerProps) {
  // Remember the last score so a rise can be shown as "+N" (React's "store the previous value" pattern).
  const [prevScore, setPrevScore] = useState(score);
  const [delta, setDelta] = useState(0);
  if (score !== prevScore) {
    if (score !== undefined && prevScore !== undefined && score > prevScore) setDelta(score - prevScore);
    setPrevScore(score);
  }
  useEffect(() => {
    if (delta <= 0) return;
    const t = window.setTimeout(() => setDelta(0), 2600);
    return () => window.clearTimeout(t);
  }, [delta]);

  const perked = delta > 0;
  const tag = perked ? `+${delta}` : state === "changed" ? "!" : state === "waiting" ? "?" : null;
  // Small head and arm movements, all done with transforms so reduced motion can switch them off.
  const headTilt = perked ? "-6deg" : state === "changed" ? "8deg" : "0deg";
  const lift = perked ? "-3px" : "0px";

  return (
    <span aria-hidden="true" className={`pointer-events-none inline-block select-none ${className}`}>
      <svg width="58" height="46" viewBox="0 0 58 46" fill="none" className="overflow-visible">
        <g
          className="transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateY(${lift})` }}
        >
          {/* Torso: a soft rounded block, seated on the card edge (y = 34) */}
          <path d="M14 34 C14 24 17 20 22 20 L26 20 C31 20 34 24 34 34 Z" fill={INK} />
          {/* Head */}
          <g
            className="transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ transform: `rotate(${headTilt})`, transformOrigin: "24px 17px" }}
          >
            <circle cx="24" cy="11" r="6" fill={INK} />
          </g>
          {/* Arm: rests on the knee when calm, points up at the tag otherwise */}
          <path
            d={state === "calm" && !perked ? "M30 25 L37 31" : "M31 24 L39 15"}
            stroke={INK}
            strokeWidth="3.2"
            strokeLinecap="round"
            className="transition-all duration-500 motion-reduce:transition-none"
          />
          {/* Legs hang over the edge of the card */}
          <path d="M18 34 L17 44" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M28 34 L30 44" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        </g>
        {/* Status tag above the raised hand */}
        {tag ? (
          <g className="transition-opacity duration-300 motion-reduce:transition-none">
            <rect
              x="37"
              y="1"
              width={tag.length > 1 ? 21 : 13}
              height="13"
              rx="3"
              fill={state === "changed" || perked ? MARK : "#fff"}
              stroke={INK}
              strokeWidth="1.2"
            />
            <text
              x={37 + (tag.length > 1 ? 10.5 : 6.5)}
              y="10.6"
              textAnchor="middle"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fontSize="8.5"
              fontWeight="700"
              fill={INK}
            >
              {tag}
            </text>
          </g>
        ) : null}
      </svg>
    </span>
  );
}

/** Picks the marker state from the review: a change beats an open item. */
export function scopeMarkerState(openChanges: number, openDecisions: number): ScopeMarkerState {
  if (openChanges > 0) return "changed";
  if (openDecisions > 0) return "waiting";
  return "calm";
}
