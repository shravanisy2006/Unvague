import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-5 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-black/60">404</p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#0b0b0c] sm:text-5xl">
        This page is <span className="blur-[3px]">vague</span>.
      </h1>
      <p className="mt-4 max-w-md text-base text-black/70">
        We could not find it. If you opened a client answer link, check that the whole link was copied.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center rounded-full bg-[#0b0b0c] px-5 text-sm font-semibold text-white hover:bg-black/80"
      >
        Back to Unvague
      </Link>
    </main>
  );
}
