"use client";

// One-line explanation of the three labels, shown until the visitor closes it.
// Remembered in this browser only (localStorage), nothing is sent anywhere.

import { useEffect, useState } from "react";

const KEY = "unvague-tip-labels-seen";

export function FirstUseTip() {
  const [show, setShow] = useState<boolean>(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.localStorage.getItem(KEY) === "1";
    } catch {
      seen = false; // storage blocked: just show the tip
    }
    const t = window.setTimeout(() => setShow(!seen), 0);
    return () => window.clearTimeout(t);
  }, []);

  if (!show) return null;

  function close() {
    setShow(false);
    try {
      window.localStorage.setItem(KEY, "1");
    } catch {
      // storage blocked: the tip simply shows again next time
    }
  }

  return (
    <div role="note" className="flex items-start gap-3 rounded-xl bg-[#fff8d1] px-4 py-3 text-sm text-[#0b0b0c] ring-1 ring-[#e8cf4a]">
      <p className="flex-1 leading-relaxed">
        <span className="font-semibold">How to read this: </span>
        <span className="font-semibold text-emerald-800">Confirmed</span> = the client said it clearly (their words are quoted).{" "}
        <span className="font-semibold text-amber-800">Unclear</span> = they mentioned it vaguely.{" "}
        <span className="font-semibold text-red-800">Missing</span> = not mentioned at all. Only Confirmed details go into the
        brief; everything else becomes a question.
      </p>
      <button
        type="button"
        onClick={close}
        aria-label="Close the tip"
        className="min-h-8 shrink-0 rounded-full px-2.5 text-xs font-semibold text-[#0b0b0c] ring-1 ring-black/20 hover:bg-white"
      >
        Got it
      </button>
    </div>
  );
}
