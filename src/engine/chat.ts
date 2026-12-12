// Chat import (Improvement 1) — pure code, runs in the browser. Nothing is sent
// anywhere until the user presses Review, and then only the client's messages.
//
// parseChat:   WhatsApp .txt export or a pasted "Name: message" chat → messages
// clientText:  the chosen client's messages joined into the text we review
// messageAt:   which message a quote came from (for the "message & date" links)
// changeFlags: decisions where a later message changes an earlier one

import type { DecisionItem, Quote } from "@/lib/types";
import type { ChangeFlag, ChatDateFormat, ChatMessage, ChatTranscript, ClientChatText, QuoteRef } from "@/types/briefready";

export const MAX_CHAT_TEXT = 12000; // same limit as a single pasted request

// Invisible marks WhatsApp puts in exports (left-to-right mark, narrow no-break space, BOM).
const clean = (line: string) => line.replace(/[‎‏﻿]/g, "").replace(/[  ]/g, " ");

const ANDROID = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4}),? (\d{1,2}):(\d{2})(?: ?([ap]\.? ?m\.?))? - (.*)$/i;
const IOS = /^\[(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4}),? (\d{1,2}):(\d{2})(?::\d{2})?(?: ?([ap]\.? ?m\.?))?\] (.*)$/i;
const PLAIN = /^([^:\n]{1,40}):\s(.+)$/;

// Lines that are not real client words.
const SKIP_TEXT = [
  /^<media omitted>$/i,
  /^(image|video|audio|sticker|gif|document) omitted$/i,
  /^this message was deleted$/i,
  /^you deleted this message$/i,
  /^null$/i,
  /\.(jpg|jpeg|png|webp|opus|mp4|pdf) \(file attached\)$/i,
];
const EDITED = /\s*<this message was edited>\s*$/i;

interface Head {
  format: ChatDateFormat;
  rawDate: string;
  sentAt: string | null;
  rest: string; // "Name: text" or a system line
}

function toIso(d: string, m: string, y: string, h: string, min: string, ampm?: string): string | null {
  let day = Number(d);
  let month = Number(m);
  // Day first (Indian phones). If the "month" is above 12, the phone used month/day.
  if (month > 12 && day <= 12) [day, month] = [month, day];
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  let hour = Number(h);
  if (ampm) {
    const pm = /^p/i.test(ampm);
    if (hour === 12) hour = pm ? 12 : 0;
    else if (pm) hour += 12;
  }
  const year = y.length === 2 ? 2000 + Number(y) : Number(y);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(Number(min))}:00`;
}

function readHead(line: string): Head | null {
  const ios = IOS.exec(line);
  if (ios) {
    return {
      format: "ios",
      rawDate: line.slice(1, line.indexOf("]")),
      sentAt: toIso(ios[1], ios[2], ios[3], ios[4], ios[5], ios[6]),
      rest: ios[7],
    };
  }
  const a = ANDROID.exec(line);
  if (a) {
    return {
      format: a[6] ? "android12" : "android",
      rawDate: line.slice(0, line.indexOf(" - ")),
      sentAt: toIso(a[1], a[2], a[3], a[4], a[5], a[6]),
      rest: a[7],
    };
  }
  return null;
}

function splitSender(rest: string): { sender: string; text: string } | null {
  const i = rest.indexOf(": ");
  if (i <= 0 || i > 60) return null; // system line ("Messages are end-to-end encrypted…")
  return { sender: rest.slice(0, i).trim(), text: rest.slice(i + 2) };
}

/** True if the text looks like a chat (several "Name: message" or dated lines). */
export function looksLikeChat(raw: string): boolean {
  const lines = raw.split(/\r?\n/).map(clean).filter((l) => l.trim());
  if (lines.length < 2) return false;
  const dated = lines.filter((l) => readHead(l)).length;
  if (dated >= 2) return true;
  const named = lines.filter((l) => PLAIN.test(l)).length;
  return named >= 2 && named >= lines.length * 0.6;
}

/** Reads a WhatsApp export (or a pasted "Name: message" chat) into messages. */
export function parseChat(raw: string): ChatTranscript {
  const lines = raw.split(/\r?\n/).map(clean);
  const dated = lines.filter((l) => readHead(l)).length;
  const messages: ChatMessage[] = [];
  let skipped = 0;
  const counts: Record<string, number> = {};
  let current: ChatMessage | null = null;

  const push = (m: ChatMessage | null) => {
    if (!m) return;
    m.text = m.text.replace(EDITED, "").trim();
    if (!m.text || SKIP_TEXT.some((re) => re.test(m.text))) {
      skipped++;
      return;
    }
    m.index = messages.length;
    m.id = `m${messages.length + 1}`;
    messages.push(m);
  };

  for (const line of lines) {
    if (dated > 0) {
      const head = readHead(line);
      if (head) {
        push(current);
        current = null;
        counts[head.format] = (counts[head.format] ?? 0) + 1;
        const who = splitSender(head.rest);
        if (!who) {
          skipped++;
          continue;
        }
        current = { id: "", index: 0, sender: who.sender, sentAt: head.sentAt, rawDate: head.rawDate, text: who.text, start: -1, end: -1 };
      } else if (current) {
        current.text += `\n${line}`; // a message that runs over several lines
      } else if (line.trim()) {
        skipped++;
      }
    } else {
      const m = PLAIN.exec(line);
      if (m) {
        push(current);
        current = { id: "", index: 0, sender: m[1].trim(), sentAt: null, rawDate: "", text: m[2], start: -1, end: -1 };
      } else if (current && line.trim()) {
        current.text += `\n${line}`;
      } else if (line.trim()) {
        skipped++;
      }
    }
  }
  push(current);

  const format = (Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] as ChatDateFormat | undefined) ?? "plain";
  const participants = [...new Set(messages.map((m) => m.sender))];
  return { format, participants, messages, skippedLines: skipped };
}

/** Best guess for who the client is: whoever wrote the most. The user can change it. */
export function guessClient(t: ChatTranscript): string | null {
  const chars: Record<string, number> = {};
  for (const m of t.messages) chars[m.sender] = (chars[m.sender] ?? 0) + m.text.length;
  return Object.entries(chars).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

/**
 * The client's messages joined into one text (blank line between messages), with
 * each message's position inside it. If it is too long, the OLDEST messages are
 * left out, because later messages are the ones that count.
 */
export function clientText(t: ChatTranscript, clientName: string, maxChars = MAX_CHAT_TEXT): ClientChatText {
  const mine = t.messages.filter((m) => m.sender === clientName);
  const kept: ChatMessage[] = [];
  let length = 0;
  for (let i = mine.length - 1; i >= 0; i--) {
    const add = mine[i].text.length + (kept.length ? 2 : 0);
    if (length + add > maxChars) break;
    kept.unshift(mine[i]);
    length += add;
  }
  let text = "";
  const messages = kept.map((m) => {
    if (text) text += "\n\n";
    const start = text.length;
    text += m.text;
    return { ...m, start, end: text.length };
  });
  return { clientName, text, messages, droppedOldMessages: mine.length - kept.length };
}

/** The message a quote (position in the client text) came from. */
export function messageAt(messages: ChatMessage[], start: number): ChatMessage | null {
  return messages.find((m) => start >= m.start && start < m.end) ?? null;
}

/** A quote with its message and date attached (for the "jump to message" links). */
export function linkQuote(q: Quote, messages: ChatMessage[] | null): QuoteRef {
  if (!messages || q.source !== "request") return { ...q, messageId: null, sentAt: null };
  const m = messageAt(messages, q.start);
  return { ...q, messageId: m?.id ?? null, sentAt: m?.sentAt ?? null };
}

/** Decisions where a later client message changed an earlier one. */
export function changeFlags(decisions: DecisionItem[], messages: ChatMessage[] | null): ChangeFlag[] {
  return decisions
    .filter((d) => d.status === "conflict" && d.quote && d.conflictQuote && d.conflictQuote.source === d.quote.source)
    .map((d) => ({
      decisionKey: d.key,
      earlier: linkQuote(d.conflictQuote!, messages),
      later: linkQuote(d.quote!, messages),
      resolved: false,
    }));
}

/** "12 Jan, 10:15 pm" from an ISO time (or the raw date if it could not be read). */
export function formatSentAt(m: Pick<ChatMessage, "sentAt" | "rawDate">): string {
  if (!m.sentAt) return m.rawDate;
  const [date, time] = m.sentAt.split("T");
  const [, mo, d] = date.split("-").map(Number);
  const [h, min] = time.split(":").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${d} ${months[mo - 1]}, ${hour12}:${String(min).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/**
 * A short source label for a quote, the same everywhere (screen, PDF, Markdown):
 *   chat:            "msg 3 · 12 Jan, 10:05 am"
 *   single message:  "request"
 *   client reply:    "client reply"
 */
export function provenanceLabel(q: Quote, messages: ChatMessage[] | null): string {
  if (q.source === "reply") return "client reply";
  if (!messages) return "request";
  const m = messageAt(messages, q.start);
  if (!m) return "request";
  const when = formatSentAt(m);
  return when ? `msg ${m.index + 1} · ${when}` : `msg ${m.index + 1}`;
}

/** True when a Conflict comes from two messages of the same chat or request ("Changed"), not from a reply. */
export function isChangedLater(d: DecisionItem): boolean {
  return d.status === "conflict" && !!d.quote && !!d.conflictQuote && d.quote.source === d.conflictQuote.source;
}
