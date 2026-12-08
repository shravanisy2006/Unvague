// Café sample: hand-written AI outputs, run through the REAL engine and guardrails.
// Used for the one-click demo, the "Simulate client reply" button, and as a
// fallback when the AI is unavailable. Nothing here bypasses the checks.

import type { AiOutput, Analysis, ReplyUpdate } from "@/lib/types";
import { assembleAnalysis } from "@/engine/analysis";
import { resolveReply } from "@/engine/replyResolver";
import { SAMPLES } from "./samples";

export const cafeSample = SAMPLES.find((s) => s.id === "cafe")!;

// What a good AI reading of the café request looks like.
export const cafeRequestAi: AiOutput = {
  decisions: [
    { key: "deliverables", status: "confirmed", quote: "website for my café", source: "request", note: "A website for a café." },
    { key: "pages", status: "unclear", quote: "just a few pages", source: "request", note: "How many pages, and which ones?" },
    { key: "features", status: "missing", quote: null, source: null, note: "No features mentioned (menu, booking, map, ordering?)." },
    { key: "contentNeeded", status: "missing", quote: null, source: null, note: "No mention of text, menu or other content." },
    { key: "contentOwner", status: "confirmed", quote: "Will send photos later", source: "request", note: "The client will provide photos." },
    { key: "deadline", status: "unclear", quote: "ASAP", source: "request", note: "No date given." },
    { key: "definitionOfDone", status: "missing", quote: null, source: null, note: "Hosting, domain and revision rounds not mentioned." },
    { key: "constraints", status: "unclear", quote: "modern website", source: "request", note: "'Modern' and 'simple' need a reference." },
    { key: "responsibilities", status: "missing", quote: null, source: null, note: "Who approves the work is not mentioned." },
  ],
  extraVagueTerms: [],
  newScope: [],
};

// What a good AI reading of the café client's reply looks like.
export const cafeReplyAi: AiOutput = {
  decisions: [
    { key: "deadline", status: "confirmed", quote: "live by 15 January", source: "reply", note: "Go-live date given." },
    { key: "pages", status: "confirmed", quote: "Pages: Home, Menu, About and Contact", source: "reply", note: "Four pages listed." },
    { key: "features", status: "confirmed", quote: "No online ordering for now, just show the menu", source: "reply", note: "Menu display only; no online ordering." },
    { key: "contentNeeded", status: "confirmed", quote: "I'll send the menu text; can you write the About page?", source: "reply", note: "Menu text from the client; About page text to be written by us." },
    { key: "constraints", status: "unclear", quote: "Keep it clean, dark colours like our Instagram", source: "reply", note: "Dark colours and an Instagram reference, but 'clean' is still vague." },
    { key: "deliverables", status: "missing", quote: null, source: null, note: "" },
    { key: "contentOwner", status: "missing", quote: null, source: null, note: "" },
    { key: "definitionOfDone", status: "missing", quote: null, source: null, note: "" },
    { key: "responsibilities", status: "missing", quote: null, source: null, note: "" },
  ],
  extraVagueTerms: [],
  newScope: [],
};

export const sampleReview: Analysis = assembleAnalysis(cafeSample.request, cafeRequestAi);

export const sampleReplyUpdates: ReplyUpdate[] = resolveReply(
  sampleReview.decisions,
  cafeSample.reply!,
  cafeReplyAi,
);

// ---------------------------------------------------------------------------
// The other two one-click samples, stored the same way so they open instantly
// instead of waiting on the live AI. Also run through the real guardrails.
// ---------------------------------------------------------------------------
const salonSample = SAMPLES.find((x) => x.id === "app-feature")!;
const logoSample = SAMPLES.find((x) => x.id === "logo")!;

export const salonRequestAi: AiOutput = {
  decisions: [
    { key: "deliverables", status: "confirmed", quote: "booking feature to our salon app", source: "request", note: "A booking feature inside the existing salon app." },
    { key: "pages", status: "missing", quote: null, source: null, note: "Which screens the booking flow needs is not said." },
    { key: "features", status: "confirmed", quote: "Customers should be able to pick a stylist and a time", source: "request", note: "Pick a stylist and a time slot." },
    { key: "contentNeeded", status: "missing", quote: null, source: null, note: "Stylist names, photos, services and working hours are not mentioned." },
    { key: "contentOwner", status: "missing", quote: null, source: null, note: "Who provides stylist and service details is not said." },
    { key: "deadline", status: "unclear", quote: "Need it soon because of the wedding season", source: "request", note: "\"Soon\" and \"wedding season\" are not a date." },
    { key: "definitionOfDone", status: "missing", quote: null, source: null, note: "Testing, app-store release and change rounds are not mentioned." },
    { key: "constraints", status: "unclear", quote: "work on both Android and iPhone", source: "request", note: "Both platforms are clear; \"user-friendly\" is not." },
    { key: "responsibilities", status: "missing", quote: null, source: null, note: "Who tests and approves the feature is not said." },
  ],
  extraVagueTerms: [],
  newScope: [],
};

export const logoRequestAi: AiOutput = {
  decisions: [
    { key: "deliverables", status: "unclear", quote: "minimal logo and some brand colours", source: "request", note: "A logo is clear; how many brand colours, and in which files, is not." },
    { key: "pages", status: "missing", quote: null, source: null, note: "A logo has no pages.", applies: false },
    { key: "features", status: "missing", quote: null, source: null, note: "A logo has no features.", applies: false },
    { key: "contentNeeded", status: "confirmed", quote: "organic tea brand called Leafline", source: "request", note: "Brand name and product are given." },
    { key: "contentOwner", status: "missing", quote: null, source: null, note: "Who provides references or a tagline is not said." },
    { key: "deadline", status: "unclear", quote: "Can we finish this quickly?", source: "request", note: "No date given." },
    { key: "definitionOfDone", status: "missing", quote: null, source: null, note: "File formats, number of concepts and revision rounds are not mentioned." },
    { key: "constraints", status: "unclear", quote: "Budget is around 15,000 rupees", source: "request", note: "A budget is given, but \"around\" leaves room; \"fresh, minimal\" needs a reference." },
    { key: "responsibilities", status: "missing", quote: null, source: null, note: "Who approves the final logo is not said." },
  ],
  extraVagueTerms: [],
  newScope: [],
};

/** Stored, code-checked reviews for every one-click sample, by sample id. */
export const STORED_SAMPLE_REVIEWS: Record<string, Analysis> = {
  [cafeSample.id]: sampleReview,
  [salonSample.id]: assembleAnalysis(salonSample.request, salonRequestAi),
  [logoSample.id]: assembleAnalysis(logoSample.request, logoRequestAi),
};
