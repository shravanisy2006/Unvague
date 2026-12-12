// Round 3 shared contract (Person A = engine, Person B = screens).
// Both sides build against these types. Change them only together.

import type { DecisionKey, Quote } from "@/lib/types";

// ---------------------------------------------------------------------------
// Improvement 3: business-type templates and must-have sections
// ---------------------------------------------------------------------------
export const BUSINESS_TYPES = ["campaign", "cafe", "school", "ecommerce", "service", "general"] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

/** A section every site of a business type should have (e.g. Cart for e-commerce). */
export interface SectionRequirement {
  id: string; // "cart"
  label: string; // "Cart"
  why: string; // one line shown to the user
  aliases: string[]; // words (or regex sources starting with "re:") that count as mentioning it
}

/** A question asked only for this business type, unless the client already covered it. */
export interface TemplateQuestion {
  id: string; // "ecommerce-payment"
  decisionKey: DecisionKey; // which of the 9 decisions it belongs to
  text: string; // names example options so the client can answer in one line
  options: string[]; // short picks for the client answer link (Improvement 2)
  blocksStart: boolean;
  answeredBy: string[]; // words (or "re:" regex sources) that mean the client already said it
}

export interface BusinessTemplate {
  type: BusinessType;
  label: string; // "Shopping / e-commerce"
  detectWords: string[]; // words (or "re:" regex sources) that suggest this type
  mustHaveSections: SectionRequirement[];
  questions: TemplateQuestion[];
}

export interface BusinessTypeResult {
  type: BusinessType;
  source: "detected" | "user";
  matchedWords: string[]; // what the detector found ([] when chosen by the user or nothing found)
}

export type SectionStatus = "mentioned" | "notMentioned" | "included" | "skipped";

export interface SectionCheck {
  sectionId: string;
  label: string;
  why: string;
  status: SectionStatus; // "included"/"skipped" only when the user decided
  quote: QuoteRef | null; // where the client mentioned it
}

// ---------------------------------------------------------------------------
// Improvement 1: chat import, several quotes per decision, change flags
// ---------------------------------------------------------------------------
/**
 * Supported WhatsApp export formats (day first, as on Indian phones):
 *  - "android":  12/01/26, 22:15 - Name: text      (2- or 4-digit year, 24-hour)
 *  - "android12": 12/01/26, 10:15 pm - Name: text  (12-hour)
 *  - "ios":      [12/01/26, 10:15:32 PM] Name: text
 *  - "plain":    Name: text   (a chat pasted without dates)
 */
export type ChatDateFormat = "android" | "android12" | "ios";

export interface ChatMessage {
  id: string; // "m12"
  index: number; // order in the chat
  sender: string;
  sentAt: string | null; // ISO date if parsed
  rawDate: string; // exactly as in the file
  text: string;
  start: number; // position in the combined client text
  end: number;
}

export interface ChatTranscript {
  format: ChatDateFormat | "plain";
  participants: string[];
  messages: ChatMessage[]; // every message, from everyone; start/end are -1 until clientText() runs
  skippedLines: number; // system lines, media and deleted messages we left out (shown to the user)
}

/** The client's messages joined into one text for the review, with positions per message. */
export interface ClientChatText {
  clientName: string;
  text: string; // client messages in order, separated by blank lines
  messages: ChatMessage[]; // the client's messages, with start/end inside `text`
  droppedOldMessages: number; // oldest client messages left out to fit the length limit
}

/** A verified quote, optionally linked to the chat message it came from. */
export type QuoteRef = Quote & {
  messageId?: string | null; // null for a single pasted message
  sentAt?: string | null;
};

export interface ChangeFlag {
  decisionKey: DecisionKey;
  earlier: QuoteRef;
  later: QuoteRef;
  resolved: boolean; // true only after the user picks one
}

// ---------------------------------------------------------------------------
// Improvement 2: client answer link (all data in the URL "#", nothing on a server)
// ---------------------------------------------------------------------------
export interface AnswerLinkQuestion {
  id: string;
  key: DecisionKey;
  text: string;
  options: string[]; // may be empty (free text)
}

export interface AnswerLinkPayload {
  v: 1;
  business: BusinessType;
  project: string; // short title, no contact details
  questions: AnswerLinkQuestion[]; // max 5
  answers?: Record<string, string>; // question id -> option or short text
}

export const ANSWER_LINK_LIMITS = { maxQuestions: 5, maxAnswerChars: 200, maxHashChars: 1800 } as const;
