// Sample WhatsApp chat (Improvement 1) with a stored, pre-verified review, so the
// demo shows a change flag instantly, even without an AI key or during an outage.
// All people and details are fictional.

import { assembleAnalysis } from "@/engine/analysis";
import { clientText, parseChat } from "@/engine/chat";
import type { AiOutput, Analysis } from "@/lib/types";

export const sampleChatRaw = `12/01/26, 10:01 am - Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.
12/01/26, 10:02 am - Priya: Hi! I run a home bakery in Baner. I want a website where people can order cakes online
12/01/26, 10:03 am - Rahul: Sure! What pages do you need?
12/01/26, 10:05 am - Priya: Home, Menu, Order page and Contact. Budget is 20k
12/01/26, 10:06 am - Priya: I'll send photos of the cakes this week
12/01/26, 10:30 am - Rahul: Great. Any deadline?
12/01/26, 10:32 am - Priya: Need it before Valentine's day, it should look modern
12/01/26, 10:33 am - Priya: <Media omitted>
13/01/26, 9:15 pm - Priya: Hey, spoke to my husband. Can we do 15k instead?
13/01/26, 9:16 pm - Priya: Also maybe skip the order page for now, just WhatsApp ordering`;

export const sampleChatTranscript = parseChat(sampleChatRaw);
export const sampleChatClient = clientText(sampleChatTranscript, "Priya");

const sampleChatAi: AiOutput = {
  decisions: [
    { key: "deliverables", status: "confirmed", quote: "I want a website", source: "request", note: "A website for a home bakery.", applies: true },
    {
      key: "pages",
      status: "unclear",
      quote: "maybe skip the order page for now",
      earlierQuote: "Home, Menu, Order page and Contact",
      source: "request",
      note: "Four pages were listed, then the order page was put in doubt.",
      applies: true,
    },
    {
      key: "features",
      status: "unclear",
      quote: "just WhatsApp ordering",
      moreQuotes: ["people can order cakes online"],
      source: "request",
      note: "Online ordering first, then WhatsApp ordering, with a 'maybe'.",
      applies: true,
    },
    { key: "contentNeeded", status: "unclear", quote: "photos of the cakes", source: "request", note: "Photos are named; the text for the pages is not.", applies: true },
    { key: "contentOwner", status: "confirmed", quote: "I'll send photos of the cakes this week", source: "request", note: "The client sends the photos.", applies: true },
    { key: "deadline", status: "unclear", quote: "Need it before Valentine's day", source: "request", note: "No exact date: 'before Valentine's day' could be any day before 14 Feb.", applies: true },
    { key: "definitionOfDone", status: "missing", quote: null, source: null, note: "Hosting, launch and revision rounds are not mentioned.", applies: true },
    {
      key: "constraints",
      status: "unclear",
      quote: "Can we do 15k instead?",
      earlierQuote: "Budget is 20k",
      moreQuotes: ["it should look modern"],
      source: "request",
      note: "The budget went from 20k to a question about 15k.",
      applies: true,
    },
    { key: "responsibilities", status: "unclear", quote: "spoke to my husband", source: "request", note: "Someone else is involved in decisions; who approves is not said.", applies: true },
  ],
  extraVagueTerms: [],
  newScope: [],
};

export const sampleChatReview: Analysis = assembleAnalysis(sampleChatClient.text, sampleChatAi);

export const CHAT_SAMPLE_ID = "whatsapp-chat";
