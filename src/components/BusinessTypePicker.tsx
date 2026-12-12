"use client";

// Business-type picker (Priority 3): shows the auto-detected business type and matched words, and lets the user override it.

import { TEMPLATES } from "@/data/templates";
import { BUSINESS_TYPES, type BusinessType, type BusinessTypeResult } from "@/types/briefready";

interface BusinessTypePickerProps {
  value: BusinessTypeResult;
  onChange: (type: BusinessType | null) => void;
}

export function BusinessTypePicker({ value, onChange }: BusinessTypePickerProps) {
  return (
    <div className="mt-4 rounded-xl border border-black/10 bg-[#fafaf9] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold text-[#0b0b0c]">
            Client website / campaign type: {TEMPLATES[value.type].label}
          </span>
          {value.source === "detected" && value.matchedWords.length > 0 ? (
            <span className="ml-2 text-xs text-black/60">
              (matched: {value.matchedWords.slice(0, 4).join(", ")})
            </span>
          ) : value.source === "user" ? (
            <span className="ml-2 text-xs text-black/60">(selected by you)</span>
          ) : (
            <span className="ml-2 text-xs text-black/60">(default)</span>
          )}
        </div>

        {value.source === "user" ? (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs font-semibold text-[#0b0b0c] underline hover:text-black/70"
          >
            Reset to auto-detect
          </button>
        ) : null}
      </div>

      <div
        role="group"
        aria-label="Choose business type"
        className="mt-2.5 flex flex-wrap gap-1.5"
      >
        {BUSINESS_TYPES.map((type) => {
          const active = value.type === type;
          return (
            <button
              key={type}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active && value.source === "user" ? null : type)}
              className={`min-h-8 rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] ${
                active
                  ? "bg-[#0b0b0c] text-white"
                  : "border border-black/15 bg-white text-[#0b0b0c] hover:bg-black/[0.04]"
              }`}
            >
              {TEMPLATES[type].label}
            </button>
          );
        })}
      </div>
    </div>
  );
}