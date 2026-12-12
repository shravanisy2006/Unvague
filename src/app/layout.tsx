import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION =
  "Paste a client's message or WhatsApp chat. See what is confirmed, unclear or missing, with the client's exact words, and what to ask next.";

export const metadata: Metadata = {
  metadataBase: new URL("https://unvague-roan.vercel.app"),
  title: "Unvague — clear project briefs",
  description: DESCRIPTION,
  openGraph: {
    title: "Unvague — clear project briefs, without guessing",
    description: DESCRIPTION,
    url: "/",
    siteName: "Unvague",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Unvague — clear project briefs, without guessing", description: DESCRIPTION },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
