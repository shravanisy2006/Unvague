import { describe, expect, it } from "vitest";
import { businessQuestions, checkSections, detectBusinessType, findFirst, openTemplateQuestions } from "./businessType";
import { createWorkspace, setBusinessType, setSectionDecision } from "./workspace";
import { clientMessage } from "./clientMessage";
import { sampleReview } from "@/data/sampleReview";
import type { Analysis } from "@/lib/types";

const t = (request: string, reply: string | null = null) => ({ request, reply });

describe("detectBusinessType", () => {
  it.each([
    ["Need a website for my café with the menu and timings", "cafe"],
    ["We want to sell our handmade sarees online with a cart and checkout", "ecommerce"],
    ["Website for our school: admissions, notices for parents and a gallery", "school"],
    ["My salon needs a site where people can book appointments", "service"],
    ["Diwali sale page, 30% off on all items, limited time only", "campaign"],
    ["Make me a portfolio", "general"],
  ])("%s → %s", (text, type) => {
    expect(detectBusinessType(text).type).toBe(type);
  });

  it("explains its guess with the words it found", () => {
    const r = detectBusinessType("A website for my bakery with the menu");
    expect(r.source).toBe("detected");
    expect(r.matchedWords).toEqual(expect.arrayContaining(["bakery", "menu"]));
  });

  it("does not take an app store or a tea blog for a shop or a café", () => {
    expect(detectBusinessType("Publish the app on the Play Store").type).toBe("general");
    expect(detectBusinessType("A blog about tea and travel").type).toBe("general");
  });
});

describe("whole-word matching", () => {
  it("does not match inside other words", () => {
    expect(findFirst("homemade cookies", ["re:\\bhome\\b(?!\\s*(delivery))"])).toBeNull();
    expect(findFirst("we offer cartography", ["cart"])).toBeNull();
    expect(findFirst("Add a Cart page", ["cart"])).toMatchObject({ text: "Cart", start: 6 });
  });

  it("does not count home delivery as a Home page", () => {
    const s = checkSections("cafe", t("We do home delivery"));
    expect(s.find((x) => x.sectionId === "home")!.status).toBe("notMentioned");
  });
});

describe("checkSections", () => {
  it("finds mentioned sections with a quote at the right place", () => {
    const request = "Online store for clothes. Need a cart and checkout with UPI.";
    const s = checkSections("ecommerce", t(request));
    const cart = s.find((x) => x.sectionId === "cart")!;
    expect(cart.status).toBe("mentioned");
    expect(request.slice(cart.quote!.start, cart.quote!.end)).toBe("cart");
    expect(s.find((x) => x.sectionId === "returns")!.status).toBe("notMentioned");
  });

  it("also reads the client's reply", () => {
    const s = checkSections("ecommerce", t("Online store", "Yes, add a returns page"));
    const r = s.find((x) => x.sectionId === "returns")!;
    expect(r.status).toBe("mentioned");
    expect(r.quote!.source).toBe("reply");
  });

  it("the user's choice wins", () => {
    const s = checkSections("cafe", t("Café site"), { menu: "skipped", privacy: "included" });
    expect(s.find((x) => x.sectionId === "menu")!.status).toBe("skipped");
    expect(s.find((x) => x.sectionId === "privacy")!.status).toBe("included");
  });
});

describe("businessQuestions", () => {
  it("asks about missing sections first, then open template questions, max 3", () => {
    const texts = t("Online store for my boutique");
    const qs = businessQuestions("ecommerce", texts, checkSections("ecommerce", texts));
    expect(qs).toHaveLength(3);
    expect(qs[0].id).toBe("b-sections");
    expect(qs[0].text).toContain("Returns and refund policy");
    // Blocking template question (product count) comes before the others.
    expect(qs[1].id).toBe("b-ecommerce-products");
  });

  it("skips questions the client already answered", () => {
    const open = openTemplateQuestions("ecommerce", t("Sell 120 products online, UPI and cash on delivery, delivery all India"));
    expect(open.map((q) => q.id)).toEqual([]);
  });

  it("a campaign with dates does not ask for dates again", () => {
    const open = openTemplateQuestions("campaign", t("Diwali sale till 5 Nov, 20% off"));
    expect(open.map((q) => q.id)).toEqual(["campaign-action"]);
  });

  it("asks nothing extra for 'general'", () => {
    expect(businessQuestions("general", t("Make a site"), [])).toEqual([]);
  });
});

describe("workspace integration", () => {
  it("detects the café sample and adds business questions to the client message", () => {
    const ws = createWorkspace(sampleReview);
    expect(ws.business.type).toBe("cafe");
    expect(ws.sections.length).toBeGreaterThan(0);
    expect(ws.businessQuestions.length).toBeGreaterThan(0);
    expect(ws.businessQuestions.length).toBeLessThanOrEqual(3);
    const msg = clientMessage(ws, "chat");
    for (const q of ws.businessQuestions) expect(msg).toContain(q.text);
  });

  it("the user can change the type and decide sections", () => {
    let ws = createWorkspace(sampleReview);
    ws = setBusinessType(ws, "ecommerce");
    expect(ws.business).toMatchObject({ type: "ecommerce", source: "user" });
    expect(ws.sections.some((s) => s.sectionId === "cart")).toBe(true);
    ws = setSectionDecision(ws, "cart", "skipped");
    expect(ws.sections.find((s) => s.sectionId === "cart")!.status).toBe("skipped");
    ws = setBusinessType(ws, null);
    expect(ws.business.type).toBe("cafe");
    expect(ws.sectionDecisions).toEqual({});
  });

  it("no section check for a job without pages (a logo)", () => {
    const logo: Analysis = {
      ...sampleReview,
      request: "Logo for my café",
      decisions: sampleReview.decisions.map((d) => (d.key === "pages" ? { ...d, applies: false } : d)),
    };
    const ws = createWorkspace(logo);
    expect(ws.sections).toEqual([]);
    expect(ws.businessQuestions).toEqual([]);
  });
});

describe("Home only counts as a page name", () => {
  it.each([
    ["Home, Menu and Contact", "mentioned"],
    ["Need a home page and a gallery", "mentioned"],
    ["Pages: About, Home.", "mentioned"],
    ["I run a home bakery in Baner", "notMentioned"],
    ["We do home delivery", "notMentioned"],
  ])("%s → %s", (text, status) => {
    expect(checkSections("cafe", { request: text, reply: null }).find((s) => s.sectionId === "home")!.status).toBe(status);
  });
});
