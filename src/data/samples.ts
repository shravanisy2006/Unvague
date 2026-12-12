// Sample requests and the sample client reply (module 0c).
// All fictional. Used for the one-click demo buttons and for testing.

import { sampleChatRaw } from "./sampleChat";

export interface SampleRequest {
  id: string;
  title: string;
  request: string;
  reply?: string; // pre-written client reply for "Simulate client reply"
}

export const SAMPLES: SampleRequest[] = [
  {
    id: "cafe",
    title: "Café website",
    request:
      "Hi! Need a modern website for my café. Keep it simple, just a few pages. Can you do it ASAP? Will send photos later.",
    reply:
      "Hi! We'd like it live by 15 January. Pages: Home, Menu, About and Contact. No online ordering for now, just show the menu. I'll send the menu text; can you write the About page? Keep it clean, dark colours like our Instagram.",
  },
  {
    id: "app-feature",
    title: "Mobile app feature",
    request:
      "Hey, we want to add a quick booking feature to our salon app. Customers should be able to pick a stylist and a time. Should be user-friendly and work on both Android and iPhone. Need it soon because of the wedding season.",
  },
  {
    id: "whatsapp-chat",
    title: "WhatsApp chat",
    request: sampleChatRaw,
  },
  {
    id: "logo",
    title: "Logo and brand kit",
    request:
      "Hello, I'm starting a small organic tea brand called Leafline. Looking for a fresh, minimal logo and some brand colours. Budget is around 15,000 rupees. Can we finish this quickly?",
  },
];
