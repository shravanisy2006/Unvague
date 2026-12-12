"use client";

// Chronological list of the client's chat messages (Priority 1) with jump-to-message highlighting.

import { formatSentAt } from "@/engine";
import type { ClientChatText } from "@/types/briefready";

interface MessageListProps {
  chat: ClientChatText;
  highlightedMessageId: string | null;
}

export function MessageList({ chat, highlightedMessageId }: MessageListProps) {
  return (
    <section
      aria-label="Client chat messages"
      className="rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <h3 className="text-sm font-semibold text-slate-900">
          Messages from {chat.clientName} ({chat.messages.length})
        </h3>
        {chat.droppedOldMessages > 0 ? (
          <span className="text-xs text-amber-700">
            {chat.droppedOldMessages} older skipped
          </span>
        ) : null}
      </div>

      <ol className="mt-3 max-h-80 space-y-2.5 overflow-y-auto pr-1">
        {chat.messages.map((m) => {
          const isHighlighted = highlightedMessageId === m.id;
          const dateLabel = formatSentAt(m);
          return (
            <li
              key={m.id}
              id={`chat-msg-${m.id}`}
              className={`rounded-lg border p-3 text-sm transition-colors ${
                isHighlighted
                  ? "border-[#0b0b0c] bg-[#ffe14d]/20 ring-2 ring-[#ffe14d]"
                  : "border-slate-200 bg-slate-50/50"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-800">{m.sender}</span>
                {dateLabel ? <span className="font-mono">{dateLabel}</span> : null}
              </div>
              <p className="mt-1 whitespace-pre-wrap leading-relaxed text-slate-800">
                {m.text}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}