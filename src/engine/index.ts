// Public engine API for the screens (Person B imports from "@/engine").
// Everything here is pure and runs in the browser. The Gemini call lives in
// gemini.ts and is only used by the API route on the server.

export { createWorkspace, setBusinessType, setSectionDecision, setApplies, applyUserAnswer, setChecklistDone, editQuestion, setPendingReply, decideReplyUpdate, applyDecidedReplyUpdates, acceptAllReplyUpdates, describeStatus } from "./workspace";
export { TO_BE_CONFIRMED } from "./buildBrief";
export { computeReadiness } from "@/lib/score";
export { DECISIONS, DECISION_BY_KEY, PHASE_LABEL } from "@/lib/decisions";
export { VAGUE_TERMS } from "./vagueTerms";
export { maskContactDetails, EMAIL_PLACEHOLDER, PHONE_PLACEHOLDER, type MaskResult } from "./mask";
export { clientMessage, type MessageStyle } from "./clientMessage";
export { kickoffGate, GATE_KEYS, type KickoffGate, type GateItem } from "./gate";
export { blocksStart } from "./questions";
export { detectBusinessType, checkSections, businessQuestions, optionsFor, TEMPLATES } from "./businessType";
export { parseChat, looksLikeChat, guessClient, clientText, messageAt, linkQuote, formatSentAt, provenanceLabel, isChangedLater, MAX_CHAT_TEXT } from "./chat";
export { allQuotes } from "./guardrails";
