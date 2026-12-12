import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms — Unvague",
  description: "The simple rules for using Unvague, a free hackathon project.",
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="12 December 2026">
      <p>
        Unvague is a free project built by Team Pixels (Shravani Yalagatti and Manasvi Kantanavar) for the We Code Coders
        CodeCrafters India 2026 hackathon. By using it, you agree to these simple terms.
      </p>

      <h2>It helps you, it does not decide for you</h2>
      <ul>
        <li>
          Unvague uses AI and can be wrong. Our code checks every quote and lowers anything the client&apos;s words do not
          support, but always read the review and the questions before you send them to a client.
        </li>
        <li>The brief, questions and PDF are drafts for you to check and edit. You are responsible for what you send.</li>
        <li>It is not legal, financial or contract advice.</li>
      </ul>

      <h2>Your part</h2>
      <ul>
        <li>Only paste messages you are allowed to share, and leave out anything confidential (see <a href="/privacy">Privacy</a>).</li>
        <li>Don&apos;t use Unvague for anything illegal or harmful, or to try to break or overload it.</li>
        <li>
          The text is analysed by Google Gemini, so Google&apos;s{" "}
          <a href="https://ai.google.dev/gemini-api/terms">Gemini API terms</a> and{" "}
          <a href="https://ai.google.dev/gemini-api/docs/usage-policies">usage policies</a> also apply. Unvague is not meant
          for people under 18.
        </li>
      </ul>

      <h2>No guarantee</h2>
      <p>
        Unvague is provided as it is, free of charge, without any guarantee that it will always be available, fast or
        correct. The free AI tier can be busy; when it is, the samples still work and your text is kept so you can try
        again.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms; the date at the top shows the latest version. The source code is public on{" "}
        <a href="https://github.com/shravanisy2006/Unvague">GitHub</a>.
      </p>
    </LegalPage>
  );
}
