import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy — Unvague",
  description: "What Unvague does with the text you paste: nothing stored on our server, sent to Google Gemini for the review.",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy" updated="12 December 2026">
      <p>
        <strong>In short:</strong> we have no database and no accounts, and we never save or log what you paste. When
        you press Review, the text is sent to Google&apos;s Gemini AI to be analysed. We use Gemini&apos;s free tier, so
        please don&apos;t paste anything confidential.
      </p>

      <h2>What leaves your browser, and where it goes</h2>
      <ul>
        <li>
          <strong>When you press Review</strong> (or check a client reply), the text goes to our server and from there to
          the Google Gemini API. For a WhatsApp chat, only the messages from the person you chose as the client are sent.
        </li>
        <li>
          <strong>Our server does not save or log it.</strong> It keeps only technical details (which AI model answered,
          how long it took, whether it worked), never the text itself.
        </li>
        <li>
          <strong>Google Gemini, free tier.</strong> Google&apos;s terms for the free tier allow Google to use what is
          sent to improve its products, and people at Google may read it for that purpose. Google itself advises not to
          send sensitive, confidential or personal information. Read the current{" "}
          <a href="https://ai.google.dev/gemini-api/terms">Gemini API terms</a>.
        </li>
        <li>
          <strong>Hide emails and phone numbers</strong> (on by default) replaces them with placeholders before
          anything leaves your browser. Names, addresses and other details are not hidden, so remove them yourself if
          needed.
        </li>
      </ul>

      <h2>What stays on your device</h2>
      <ul>
        <li>
          <strong>Your current review is saved in this browser</strong> (local storage), so a refresh does not lose
          your work. It never leaves your device. Press <em>Clear saved review</em> to delete it, and do that on a
          shared computer.
        </li>
        <li>
          <strong>The Kickoff PDF and Markdown</strong> are made in your browser.
        </li>
        <li>
          <strong>Client answer links</strong> keep the questions after the &quot;#&quot; in the link. Browsers never
          send that part to a server, and the answers page saves and sends nothing. The client copies their answers and
          sends them to you themselves.
        </li>
      </ul>

      <h2>What we don&apos;t do</h2>
      <ul>
        <li>No accounts, no cookies, no analytics, no advertising, no tracking.</li>
        <li>We don&apos;t sell or share anything, because we don&apos;t keep anything.</li>
      </ul>

      <h2>Hosting</h2>
      <p>
        The site runs on Vercel. Like any web host, Vercel keeps short-lived request logs (for example your IP address
        and the time of the request) for security and to keep the service running. To stop the free AI quota being
        used up, our server counts requests per IP address in memory for one minute; it is not written down anywhere.
      </p>

      <h2>Questions</h2>
      <p>
        Open an issue on <a href="https://github.com/shravanisy2006/Unvague/issues">GitHub</a>. Please don&apos;t paste
        real client details there.
      </p>
    </LegalPage>
  );
}
