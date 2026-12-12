// Client-ready message formats for the question list (pure code, no AI).
// "chat"  — short and friendly, for WhatsApp / Instagram / Slack
// "email" — with a subject line and a polite closing
// Uses the questions exactly as shown on screen, including the user's edits.

import type { Workspace } from "@/lib/types";

export type MessageStyle = "chat" | "email";

export function clientMessage(ws: Workspace, style: MessageStyle): string {
  const qs = [...ws.questions, ...ws.businessQuestions].map((q, i) => `${i + 1}. ${q.text}`);

  if (style === "chat") {
    if (qs.length === 0) return "Hi! Thanks for the details. We have everything we need to get started.";
    return [
      "Hi! Thanks for the details.",
      `Before we start, could you help with ${qs.length === 1 ? "one quick question" : `${qs.length} quick questions`}?`,
      "",
      ...qs,
      "",
      "Thanks!",
    ].join("\n");
  }

  if (qs.length === 0) {
    return [
      "Subject: Ready to start",
      "",
      "Hi,",
      "",
      "Thanks for sharing the project details. We have everything we need, and we'll send the final brief for your approval shortly.",
      "",
      "Best regards,",
    ].join("\n");
  }
  return [
    "Subject: A few questions before we start",
    "",
    "Hi,",
    "",
    "Thanks for sharing the project details. To make sure we build exactly what you need, could you help with these questions?",
    "",
    ...qs,
    "",
    "Once we have your answers, we'll share the final brief for your approval.",
    "",
    "Best regards,",
  ].join("\n");
}
