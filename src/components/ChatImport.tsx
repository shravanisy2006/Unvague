"use client";

// Chat import controls (Priority 1): upload a WhatsApp .txt export and pick which participant is the client.

import { useMemo, useRef } from "react";
import { clientText, guessClient, looksLikeChat, parseChat } from "@/engine";

interface ChatImportProps {
  rawText: string;
  selectedClient: string | null;
  onLoadText: (text: string) => void;
  onSelectClient: (name: string) => void;
  disabled?: boolean;
}

export function ChatImport({
  rawText,
  selectedClient,
  onLoadText,
  onSelectClient,
  disabled = false,
}: ChatImportProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const isChat = useMemo(() => looksLikeChat(rawText), [rawText]);
  const transcript = useMemo(() => (isChat ? parseChat(rawText) : null), [isChat, rawText]);
  const activeClient = useMemo(() => {
    if (!transcript) return null;
    if (selectedClient && transcript.participants.includes(selectedClient)) return selectedClient;
    return guessClient(transcript);
  }, [transcript, selectedClient]);

  const preview = useMemo(() => {
    if (!transcript || !activeClient) return null;
    return clientText(transcript, activeClient);
  }, [transcript, activeClient]);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onLoadText(text);
    event.target.value = "";
  }

  return (
    <div className="mt-3 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept=".txt,text/plain"
          onChange={(event) => void handleFileChange(event)}
          className="sr-only"
          id="whatsapp-file-upload"
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => fileRef.current?.click()}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-black/15 bg-white px-3.5 text-xs font-semibold text-[#0b0b0c] transition-colors hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] disabled:opacity-50"
        >
          Upload WhatsApp .txt
        </button>
        <span className="text-xs text-black/60">
          Or paste a WhatsApp export or <code className="rounded bg-black/[0.05] px-1">Name: message</code> chat directly above.
        </span>
      </div>

      {transcript ? (
        <div className="rounded-xl border border-black/10 bg-[#fafaf9] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#0b0b0c]">
              Chat detected ({transcript.messages.length} message{transcript.messages.length === 1 ? "" : "s"}
              {transcript.skippedLines > 0
                ? `, ${transcript.skippedLines} system/media line${transcript.skippedLines === 1 ? "" : "s"} skipped`
                : ""}
              )
            </p>
            <span className="font-mono text-[11px] uppercase tracking-wide text-black/55">
              Only client messages are sent
            </span>
          </div>

          {transcript.participants.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-black/70">Who is the client?</span>
              {transcript.participants.map((name) => {
                const active = name === activeClient;
                return (
                  <button
                    key={name}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    onClick={() => onSelectClient(name)}
                    className={`min-h-8 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] disabled:opacity-50 ${
                      active
                        ? "bg-[#0b0b0c] text-white"
                        : "border border-black/15 bg-white text-[#0b0b0c] hover:bg-black/[0.04]"
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          ) : null}

          {preview && preview.droppedOldMessages > 0 ? (
            <p className="mt-2 text-xs text-amber-800">
              Kept the newest {preview.messages.length} client messages ({preview.droppedOldMessages} older ones were left out to fit the 12,000-character limit).
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}