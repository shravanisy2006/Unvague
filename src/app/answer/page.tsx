// /answer — the page a client opens from an answer link (Improvement 2).
// Everything it shows comes from the part of the link after "#", which browsers
// never send to a server. Nothing the client types is sent anywhere either.

import type { Metadata } from "next";
import { AnswerForm } from "@/components/AnswerForm";

export const metadata: Metadata = {
  title: "Answer a few questions — Unvague",
  robots: { index: false, follow: false },
};

export default function AnswerPage() {
  return (
    <main className="min-h-screen bg-[#f6f6f4] px-4 py-10 sm:py-16">
      <AnswerForm />
    </main>
  );
}
