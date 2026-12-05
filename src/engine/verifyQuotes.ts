// Quote verifier (module 4) — pure code, no AI.
// Finds a quote inside the original text even if spacing, letter case,
// curly quotes or dashes differ, and returns its exact position.
// If the quote is not really in the text, it returns null.

import type { Quote, TextSource } from "@/lib/types";

const CHAR_MAP: Record<string, string> = {
  "‘": "'", "’": "'", "‚": "'", "‛": "'", "′": "'",
  "“": '"', "”": '"', "„": '"', "″": '"',
  "–": "-", "—": "-", "−": "-",
  "…": "...",
};

interface Normalized {
  text: string; // normalised text
  map: number[]; // map[i] = position in the original text of normalised char i
}

/** Lower-case, straighten quotes and dashes, collapse whitespace. Keeps a position map. */
export function normalizeWithMap(input: string): Normalized {
  const chars: string[] = [];
  const map: number[] = [];
  let lastWasSpace = true; // drops leading whitespace
  for (let i = 0; i < input.length; i++) {
    const raw = input[i];
    if (/\s/.test(raw)) {
      if (!lastWasSpace) {
        chars.push(" ");
        map.push(i);
        lastWasSpace = true;
      }
      continue;
    }
    const replaced = (CHAR_MAP[raw] ?? raw).toLowerCase();
    for (const c of replaced) {
      chars.push(c);
      map.push(i);
    }
    lastWasSpace = false;
  }
  if (chars[chars.length - 1] === " ") {
    chars.pop();
    map.pop();
  }
  return { text: chars.join(""), map };
}

/** Removes quote marks and trailing punctuation the AI sometimes wraps around a quote. */
function cleanQuote(quote: string): string {
  return normalizeWithMap(quote)
    .text.replace(/^["'`]+|["'`]+$/g, "")
    .replace(/[.,;:!?]+$/g, "")
    .trim();
}

/** Returns the start/end position of the quote in the source, or null if it is not there. */
export function locateQuote(source: string, quote: string): { start: number; end: number } | null {
  const needle = cleanQuote(quote);
  if (needle.length < 2) return null;
  const hay = normalizeWithMap(source);
  const idx = hay.text.indexOf(needle);
  if (idx === -1) return null;
  const start = hay.map[idx];
  const end = hay.map[idx + needle.length - 1] + 1;
  return { start, end };
}

/** Builds a verified Quote (using the exact original wording), or null. */
export function verifyQuote(sourceText: string, quoteText: string, source: TextSource): Quote | null {
  const pos = locateQuote(sourceText, quoteText);
  if (!pos) return null;
  return { text: sourceText.slice(pos.start, pos.end), source, start: pos.start, end: pos.end };
}

/** True if two pieces of text say the same thing word for word (ignoring case/spacing). */
export function sameWording(a: string, b: string): boolean {
  return cleanQuote(a) === cleanQuote(b);
}
