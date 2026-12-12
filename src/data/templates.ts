// Business-type templates (Improvement 3). Data only: no logic here.
// Words are matched as whole words, case-insensitive. An entry starting with
// "re:" is a regular expression source instead.
// First draft by Person A; Person B owns the wording from here on.

import type { BusinessTemplate, BusinessType, SectionRequirement } from "@/types/briefready";

const DATE_RE =
  "re:\\b\\d{1,2}(st|nd|rd|th)?\\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\b|\\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\s+\\d{1,2}(st|nd|rd|th)?\\b|\\b\\d{1,2}[/.-]\\d{1,2}([/.-]\\d{2,4})?\\b";

// Sections most sites need, whatever the business.
const HOME: SectionRequirement = {
  id: "home",
  label: "Home",
  why: "The first page people land on.",
  aliases: ["homepage", "home page", "landing page", "re:\\bhome\\b(?!\\s*(delivery|tuition|tutor|made|cooked|service|services|visit))"],
};
const CONTACT: SectionRequirement = {
  id: "contact",
  label: "Contact",
  why: "Phone, WhatsApp, email or address so customers can reach the business.",
  aliases: ["contact", "contact us", "phone number", "whatsapp", "call us", "email us", "address"],
};
const PRIVACY: SectionRequirement = {
  id: "privacy",
  label: "Privacy policy",
  why: "Needed whenever the site collects names, phone numbers or payments.",
  aliases: ["privacy", "privacy policy", "data policy"],
};

export const TEMPLATES: Record<BusinessType, BusinessTemplate> = {
  campaign: {
    type: "campaign",
    label: "Promotion / limited-time campaign",
    detectWords: [
      "campaign", "promotion", "promo", "sale", "offer", "discount", "limited time", "limited period",
      "festive", "diwali", "christmas", "new year", "launch offer", "coupon", "countdown", "only till",
    ],
    mustHaveSections: [
      { id: "offer", label: "Offer details", why: "What exactly is on offer, and its conditions.", aliases: ["offer", "deal", "discount", "% off", "re:\\d+\\s*%", "sale", "free"] },
      { id: "dates", label: "Start and end dates", why: "A campaign page must say when the offer starts and ends.", aliases: ["till", "until", "ends on", "last date", "valid till", "valid until", DATE_RE] },
      { id: "cta", label: "Call-to-action button", why: "One clear action: buy, register or claim.", aliases: ["buy now", "shop now", "register", "sign up", "signup", "claim", "book now", "button", "form"] },
      { id: "terms", label: "Terms and conditions", why: "Offer rules protect the business if there is a dispute.", aliases: ["terms", "t&c", "conditions", "terms and conditions"] },
      CONTACT,
    ],
    questions: [
      {
        id: "campaign-dates",
        decisionKey: "deadline",
        text: "When does the campaign start and end (exact dates), and what should the page show after it ends?",
        options: ["Remove the page", "Show 'Offer ended'", "Redirect to the main site"],
        blocksStart: true,
        answeredBy: [DATE_RE, "till", "until", "ends on", "last date"],
      },
      {
        id: "campaign-offer",
        decisionKey: "features",
        text: "What exactly is the offer (for example 20% off, buy 1 get 1, free delivery), and are there conditions such as a minimum order or limited stock?",
        options: ["% discount", "Buy 1 get 1", "Free delivery", "Free gift"],
        blocksStart: false,
        answeredBy: ["re:\\d+\\s*%", "% off", "buy 1 get 1", "bogo", "free delivery", "free gift", "flat"],
      },
      {
        id: "campaign-action",
        decisionKey: "features",
        text: "What should visitors do on the page: buy, register, claim a coupon or visit the store? Where should that button lead?",
        options: ["Buy online", "Register", "Claim a coupon", "Visit the store"],
        blocksStart: false,
        answeredBy: ["register", "buy now", "shop now", "claim", "coupon code", "sign up", "book now"],
      },
    ],
  },

  cafe: {
    type: "cafe",
    label: "Café / restaurant",
    detectWords: [
      "cafe", "café", "restaurant", "canteen", "bakery", "food", "menu", "dine", "dining", "kitchen",
      "eatery", "bistro", "dhaba", "coffee shop", "tea stall", "biryani", "pizza", "table booking", "takeaway",
    ],
    mustHaveSections: [
      HOME,
      { id: "menu", label: "Menu", why: "The first thing visitors look for.", aliases: ["menu", "dishes", "food list", "price list"] },
      { id: "location", label: "Location and opening hours", why: "Address, map and timings bring people through the door.", aliases: ["location", "address", "map", "google maps", "timings", "opening hours", "hours", "directions"] },
      CONTACT,
      PRIVACY,
    ],
    questions: [
      {
        id: "cafe-ordering",
        decisionKey: "features",
        text: "Should people only view the menu, or also order or book? For example: view only, order on WhatsApp, Zomato/Swiggy links, or table booking.",
        options: ["View only", "Order on WhatsApp", "Zomato/Swiggy links", "Table booking"],
        blocksStart: false,
        answeredBy: ["order", "ordering", "zomato", "swiggy", "table booking", "reservation", "reserve", "view only"],
      },
      {
        id: "cafe-menu-content",
        decisionKey: "contentOwner",
        text: "Who will send the menu with prices, and how often does it change (daily specials, seasonal items)?",
        options: ["Owner sends it once", "Changes weekly", "Daily specials"],
        blocksStart: true,
        answeredBy: ["prices", "price list", "specials", "send the menu", "share the menu"],
      },
      {
        id: "cafe-photos",
        decisionKey: "contentNeeded",
        text: "Do you have photos of the food and the place, or should we plan a photo shoot or use stock photos?",
        options: ["We have photos", "Plan a shoot", "Use stock photos"],
        blocksStart: false,
        answeredBy: ["photo", "photos", "pictures", "pics", "shoot", "images"],
      },
    ],
  },

  school: {
    type: "school",
    label: "School / college / coaching",
    detectWords: [
      "school", "college", "students", "student", "parents", "admission", "admissions", "teachers",
      "principal", "notices", "circular", "academy", "coaching", "tuition", "classes", "institute", "campus",
    ],
    mustHaveSections: [
      HOME,
      { id: "about", label: "About", why: "History, principal's message and affiliation build trust with parents.", aliases: ["about us", "about page", "about section", "history", "principal", "our story", "affiliation"] },
      { id: "admissions", label: "Admissions", why: "Parents look for the process, fees and dates first.", aliases: ["admission", "admissions", "enrol", "enroll", "enrolment", "apply", "fees"] },
      { id: "notices", label: "Notices and events", why: "Circulars, holidays and events keep parents informed.", aliases: ["notice", "notices", "circular", "circulars", "announcements", "events", "calendar", "holidays"] },
      { id: "gallery", label: "Gallery", why: "Photos of the campus and events.", aliases: ["gallery", "photos", "pictures", "albums"] },
      CONTACT,
      PRIVACY,
    ],
    questions: [
      {
        id: "school-admissions",
        decisionKey: "features",
        text: "Should parents apply for admission online, or only read the process and download a form?",
        options: ["Apply online", "Download a form", "Read the process only"],
        blocksStart: false,
        answeredBy: ["apply online", "online admission", "admission form", "download"],
      },
      {
        id: "school-updates",
        decisionKey: "responsibilities",
        text: "Who will post notices and events, and how often? Should school staff be able to update them without a developer?",
        options: ["Staff update it", "We update it for you", "Rarely changes"],
        blocksStart: false,
        answeredBy: ["staff will", "admin panel", "update it ourselves", "we will update", "cms"],
      },
      {
        id: "school-photos",
        decisionKey: "contentNeeded",
        text: "Who provides the gallery photos, and do you have permission to show students in them?",
        options: ["School provides, permission taken", "No student photos", "Need to check"],
        blocksStart: false,
        answeredBy: ["permission", "consent", "no student photos"],
      },
    ],
  },

  ecommerce: {
    type: "ecommerce",
    label: "Shopping / e-commerce",
    detectWords: [
      "e-commerce", "ecommerce", "online store", "online shop", "sell online", "selling online", "shop online",
      "products", "cart", "checkout", "orders", "catalogue", "catalog", "boutique", "clothing", "clothes",
    ],
    mustHaveSections: [
      HOME,
      { id: "products", label: "Product listing", why: "Where customers browse what is for sale.", aliases: ["products", "product list", "product listing", "listing page", "shop page", "catalogue", "catalog", "collection", "collections"] },
      { id: "productPage", label: "Product page", why: "Photos, price, sizes and an Add to cart button for each item.", aliases: ["product page", "product details", "product detail"] },
      { id: "cart", label: "Cart", why: "Customers need to review what they are buying.", aliases: ["cart", "basket", "bag"] },
      { id: "checkout", label: "Checkout and payment", why: "Address, payment and order confirmation.", aliases: ["checkout", "payment", "pay online", "upi", "razorpay", "cash on delivery", "cod"] },
      { id: "returns", label: "Returns and refund policy", why: "Required for online selling and builds trust.", aliases: ["return", "returns", "refund", "refunds", "exchange"] },
      { id: "shipping", label: "Shipping and delivery info", why: "Where you deliver, how long it takes and what it costs.", aliases: ["shipping", "courier", "re:(?<!cash on )\\bdelivery\\b"] },
      CONTACT,
      PRIVACY,
    ],
    questions: [
      {
        id: "ecommerce-payment",
        decisionKey: "features",
        text: "How will customers pay? For example UPI, cards, cash on delivery, or all three.",
        options: ["UPI", "Cards", "Cash on delivery", "All three"],
        blocksStart: false,
        answeredBy: ["upi", "card", "cards", "cash on delivery", "cod", "razorpay", "paytm", "stripe", "payment gateway"],
      },
      {
        id: "ecommerce-delivery",
        decisionKey: "constraints",
        text: "Where will you deliver (only your city, all of India, or pickup only), and who ships the orders: you or a courier?",
        options: ["Only our city", "All of India", "Pickup only"],
        blocksStart: false,
        answeredBy: ["all india", "pan india", "across india", "pickup", "courier", "shiprocket", "delivery area", "only in"],
      },
      {
        id: "ecommerce-products",
        decisionKey: "contentNeeded",
        text: "How many products will you start with (for example 20, 100 or 500), and who adds the photos, prices and descriptions?",
        options: ["Under 50", "50 to 200", "More than 200"],
        blocksStart: true,
        answeredBy: ["re:\\b\\d+\\s*(\\+\\s*)?([a-z-]+\\s+){0,2}(products|items|designs|pieces|sarees|skus)\\b"],
      },
    ],
  },

  service: {
    type: "service",
    label: "Service business site (clinic, salon, agency)",
    detectWords: [
      "salon", "spa", "clinic", "doctor", "dentist", "plumber", "plumbing", "electrician", "repair", "repairs",
      "consultant", "consulting", "agency", "lawyer", "gym", "fitness", "studio", "photographer", "services",
      "appointment", "appointments", "booking", "bookings",
    ],
    mustHaveSections: [
      HOME,
      { id: "services", label: "Services and prices", why: "What you offer and roughly what it costs.", aliases: ["services", "service list", "pricing", "prices", "rates", "packages"] },
      { id: "booking", label: "Booking or enquiry", why: "The way a visitor becomes a customer.", aliases: ["book", "booking", "appointment", "appointments", "enquiry", "inquiry", "quote", "form"] },
      { id: "reviews", label: "Reviews", why: "Proof from past customers.", aliases: ["reviews", "testimonials", "ratings", "google reviews"] },
      CONTACT,
      PRIVACY,
    ],
    questions: [
      {
        id: "service-booking",
        decisionKey: "features",
        text: "How should customers book: an enquiry form, a call button, WhatsApp, or a booking calendar with time slots?",
        options: ["Enquiry form", "Call button", "WhatsApp", "Booking calendar"],
        blocksStart: false,
        answeredBy: ["whatsapp", "calendar", "slot", "slots", "call button", "enquiry form", "inquiry form"],
      },
      {
        id: "service-pricing",
        decisionKey: "contentNeeded",
        text: "Should prices be shown on the site (fixed or 'starting from'), or should people ask for a quote?",
        options: ["Fixed prices", "Starting from", "Ask for a quote"],
        blocksStart: false,
        answeredBy: ["price", "prices", "pricing", "rates", "packages", "quote", "starting from", "₹"],
      },
      {
        id: "service-area",
        decisionKey: "constraints",
        text: "Which areas or cities do you serve, and on which days and hours?",
        options: ["One city", "Several cities", "Online only"],
        blocksStart: false,
        answeredBy: ["area", "areas", "city", "cities", "timings", "hours", "days", "online only", "serving", "we serve", "we cover", "across"],
      },
    ],
  },

  general: {
    type: "general",
    label: "Other / not sure",
    detectWords: [],
    mustHaveSections: [HOME, CONTACT],
    questions: [],
  },
};
