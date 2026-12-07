// Placeholder card for the 2-minute product demo video on the front page.

export function VideoBlock() {
  return (
    <section
      aria-label="Product demo video"
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-5"
    >
      <div>
        <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600">
          2-minute walkthrough
        </span>
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          See Unvague in action
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          How to turn a vague client message into a confirmed kickoff brief in under two minutes.
        </p>
      </div>

      <div className="mt-4 flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-4 py-6 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-5 w-5 translate-x-0.5"
          >
            <path d="M8 5.14v14l11-7-11-7z" />
          </svg>
        </div>
        <p className="mt-2.5 text-sm font-medium text-slate-800">
          Demo video coming soon
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          Try the Café website sample below in the meantime.
        </p>
      </div>
    </section>
  );
}
