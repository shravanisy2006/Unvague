"use client";

// Pauses every CSS animation inside it while it is off screen
// (see [data-paused] in globals.css).

import { useRef } from "react";
import { useInView } from "./useInView";

export function PauseWhenHidden({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  return (
    <div ref={ref} data-paused={inView ? undefined : ""} className={className}>
      {children}
    </div>
  );
}
