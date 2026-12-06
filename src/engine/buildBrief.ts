// Brief and checklist builders (module 6) — pure code, no AI.
// The brief can ONLY be filled from confirmed items (the client's own quoted
// words, or the user's own answer). Everything else is null, which the screen
// shows as "To be confirmed".

import { DECISIONS } from "@/lib/decisions";
import type { BriefField, ChecklistItem, DecisionItem } from "@/lib/types";

export const TO_BE_CONFIRMED = "To be confirmed";

export function buildBrief(decisions: DecisionItem[]): BriefField[] {
  const byKey = new Map(decisions.map((d) => [d.key, d]));
  return DECISIONS.map((info): BriefField => {
    const d = byKey.get(info.key);
    const applies = d?.applies ?? true;
    if (!d || d.status !== "confirmed") {
      return { key: info.key, label: info.label, applies, value: null, basis: null, edited: false };
    }
    if (d.confirmedBy === "user") {
      return { key: info.key, label: info.label, applies, value: d.userValue, basis: "user", edited: true };
    }
    return {
      key: info.key,
      label: info.label,
      applies,
      value: d.quote ? `"${d.quote.text}"` : null,
      basis: d.confirmedBy,
      edited: false,
    };
  });
}

// Extra handoff items that depend on a decision being settled.
const HANDOFF_EXTRAS: { id: string; text: string; decision: DecisionItem["key"] }[] = [
  { id: "c-handover-files", text: "Hand over final files, access and logins", decision: "definitionOfDone" },
  { id: "c-signoff", text: "Get sign-off from the approver", decision: "responsibilities" },
];

/** Builds the checklist. Ticks from the previous checklist are kept. */
export function buildChecklist(decisions: DecisionItem[], previous: ChecklistItem[] = []): ChecklistItem[] {
  const done = new Map(previous.map((c) => [c.id, c.done]));
  const byKey = new Map(decisions.map((d) => [d.key, d]));
  const isConfirmed = (k: DecisionItem["key"]) => byKey.get(k)?.status === "confirmed";

  // Decisions that don't apply (e.g. Pages for a logo) get no checklist item.
  const applicable = DECISIONS.filter((info) => byKey.get(info.key)?.applies ?? true);
  const items: ChecklistItem[] = applicable.map((info) => {
    const id = `c-${info.key}`;
    const d = byKey.get(info.key);
    const value =
      d?.status === "confirmed" ? (d.confirmedBy === "user" ? d.userValue : d.quote?.text) : null;
    return {
      id,
      text: value ? `${info.checklist}: ${value}` : `${info.checklist} (${TO_BE_CONFIRMED})`,
      done: done.get(id) ?? false,
      decision: info.key,
      phase: info.phase,
      blocked: !isConfirmed(info.key),
    };
  });

  for (const extra of HANDOFF_EXTRAS) {
    items.push({
      id: extra.id,
      text: extra.text,
      done: done.get(extra.id) ?? false,
      decision: extra.decision,
      phase: "handoff",
      blocked: !isConfirmed(extra.decision),
    });
  }
  return items;
}
