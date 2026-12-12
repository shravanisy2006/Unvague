"use client";

// Must-have sections card (Priority 3): lists each expected section for the business type as mentioned or not, with Include / Not needed buttons.

import type { SectionCheck } from "@/types/briefready";

interface SectionsCardProps {
  sections: SectionCheck[];
  businessLabel: string;
  onDecide: (sectionId: string, d: "included" | "skipped" | null) => void;
}

export function SectionsCard({ sections, businessLabel, onDecide }: SectionsCardProps) {
  if (sections.length === 0) return null;

  const missingCount = sections.filter((s) => s.status === "notMentioned").length;

  return (
    <section
      aria-label="Must-have sections"
      className="rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Must-have sections ({businessLabel})
          </h3>
          <p className="text-xs text-slate-600">
            {missingCount > 0
              ? `${missingCount} expected section${missingCount === 1 ? "" : "s"} not mentioned yet.`
              : "All expected sections are accounted for."}
          </p>
        </div>
      </div>

      <ul className="mt-3 space-y-2.5">
        {sections.map((section) => {
          const isMentioned = section.status === "mentioned";
          const isIncluded = section.status === "included";
          const isSkipped = section.status === "skipped";

          const badge = isMentioned
            ? { label: "Mentioned", className: "border-emerald-200 bg-emerald-50 text-emerald-800" }
            : isIncluded
              ? { label: "Included", className: "border-emerald-200 bg-emerald-50 text-emerald-800" }
              : isSkipped
                ? { label: "Not needed", className: "border-slate-200 bg-slate-100 text-slate-600" }
                : { label: "Not mentioned", className: "border-amber-200 bg-amber-50 text-amber-800" };

          return (
            <li
              key={section.sectionId}
              className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">{section.label}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>

                {!isMentioned ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-pressed={isIncluded}
                      onClick={() => onDecide(section.sectionId, isIncluded ? null : "included")}
                      className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                        isIncluded
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-emerald-50"
                      }`}
                    >
                      Include
                    </button>
                    <button
                      type="button"
                      aria-pressed={isSkipped}
                      onClick={() => onDecide(section.sectionId, isSkipped ? null : "skipped")}
                      className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                        isSkipped
                          ? "border-slate-700 bg-slate-700 text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      Not needed
                    </button>
                  </div>
                ) : null}
              </div>

              <p className="mt-1 text-xs text-slate-600">{section.why}</p>

              {section.quote ? (
                <p className="mt-1.5 text-xs italic text-slate-800">
                  &ldquo;{section.quote.text}&rdquo;
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}