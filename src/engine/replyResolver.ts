// Client-reply resolver (module 9) — pure code, no AI.
// Compares what the reply says with the current review and PROPOSES updates.
// Nothing changes until the user accepts each update (see workspace.ts).
//
//   answered   — an open decision is now clearly answered, quoted from the reply
//   stillVague — the reply mentions it, but still vaguely ("sometime next month")
//   conflict   — the reply says something different from what was already confirmed
//   newScope   — the reply asks for something the request never mentioned

import type { AiOutput, DecisionItem, ReplyUpdate } from "@/lib/types";
import { DECISION_BY_KEY } from "@/lib/decisions";
import { applyGuardrails } from "./guardrails";
import { sameWording, verifyQuote } from "./verifyQuotes";

/**
 * @param current  the decisions as shown on screen (including "Confirmed by you")
 * @param reply    the client's reply text
 * @param ai       the AI's reading of the reply (quotes must come from the reply)
 */
export function resolveReply(current: DecisionItem[], reply: string, ai: AiOutput): ReplyUpdate[] {
  const fromReply = applyGuardrails(ai, { request: "", reply }, ["reply"]);
  const byKey = new Map(current.map((d) => [d.key, d]));
  const updates: ReplyUpdate[] = [];

  for (const r of fromReply) {
    if (r.status === "missing" || !r.quote) continue; // the reply doesn't address it
    const prev = byKey.get(r.key) ?? null;
    const label = DECISION_BY_KEY[r.key].label;

    if (prev?.status === "confirmed") {
      // Only a clear, different answer counts as a conflict.
      const prevText = prev.confirmedBy === "user" ? (prev.userValue ?? "") : (prev.quote?.text ?? "");
      if (r.status !== "confirmed" || sameWording(prevText, r.quote.text)) continue;
      updates.push({
        id: `ru-${r.key}`,
        key: r.key,
        kind: "conflict",
        quote: r.quote,
        note: `The reply says something different about ${label.toLowerCase()} than what was already confirmed. Choose which one stands.`,
        previous: prev,
        accepted: null,
      });
      continue;
    }

    updates.push({
      id: `ru-${r.key}`,
      key: r.key,
      kind: r.status === "confirmed" ? "answered" : "stillVague",
      quote: r.quote,
      note:
        r.status === "confirmed"
          ? `The client answered this in their reply.`
          : `The reply mentions this, but it is still not clear.${r.vagueTerms.length ? ` Vague wording: ${r.vagueTerms.join(", ")}.` : ""}`,
      previous: prev,
      accepted: null,
    });
  }

  ai.newScope.forEach((s, i) => {
    const quote = verifyQuote(reply, s.quote, "reply");
    if (!quote) return; // never show scope the client didn't actually write
    updates.push({
      id: `ru-scope-${i}`,
      key: null,
      kind: "newScope",
      quote,
      note: s.note.trim() || "New request in the reply that was not in the original request.",
      previous: null,
      accepted: null,
    });
  });

  return updates;
}
