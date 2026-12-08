import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cafeRequestAi, cafeSample } from "@/data/sampleReview";

// Fake Gemini responses so tests never need a real API key.
function geminiReply(output: unknown, status = 200) {
  return new Response(
    JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(output) }] } }] }),
    { status },
  );
}

describe("Gemini client", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.GEMINI_API_KEY = "test-key";
    process.env.GEMINI_MODEL = "test-model";
  });
  afterEach(() => vi.unstubAllGlobals());

  it("falls back to an older request format when the API rejects the newer one", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("{}", { status: 400 }))
      .mockResolvedValueOnce(geminiReply(cafeRequestAi));
    vi.stubGlobal("fetch", fetchMock);
    const { generateAiOutput } = await import("./gemini");
    const out = await generateAiOutput("system", "user");
    expect(out.decisions).toHaveLength(9);
    const firstBody = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(firstBody.generationConfig.thinkingConfig.thinkingLevel).toBe("low");
    const secondBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(secondBody.generationConfig.responseJsonSchema).toBeDefined();
  });

  it("never shows badly shaped AI output", async () => {
    const fetchMock = vi.fn().mockResolvedValue(geminiReply({ nonsense: true }));
    vi.stubGlobal("fetch", fetchMock);
    const { generateAiOutput, AiError } = await import("./gemini");
    await expect(generateAiOutput("s", "u")).rejects.toBeInstanceOf(AiError);
  });

  it("skips a format that is too slow and uses the next one", async () => {
    process.env.GEMINI_ATTEMPT_TIMEOUT_MS = "50";
    const hang = (_url: string, init: { signal: AbortSignal }) =>
      new Promise<Response>((_, reject) =>
        init.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" }))),
      );
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(hang)
      .mockResolvedValueOnce(geminiReply(cafeRequestAi));
    vi.stubGlobal("fetch", fetchMock);
    const { generateAiOutput } = await import("./gemini");
    const out = await generateAiOutput("s", "u");
    expect(out.decisions).toHaveLength(9);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    delete process.env.GEMINI_ATTEMPT_TIMEOUT_MS;
  });

  it("switches to the fallback model when the main model is rate-limited", async () => {
    process.env.GEMINI_FALLBACK_MODEL = "backup-model";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("{}", { status: 429 }))
      .mockResolvedValueOnce(geminiReply(cafeRequestAi));
    vi.stubGlobal("fetch", fetchMock);
    const { generateAiOutput } = await import("./gemini");
    const out = await generateAiOutput("s", "u");
    expect(out.decisions).toHaveLength(9);
    expect(String(fetchMock.mock.calls[1][0])).toContain("backup-model");
    delete process.env.GEMINI_FALLBACK_MODEL;
  });

  it("retries once when Google is briefly overloaded", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("{}", { status: 503 }))
      .mockResolvedValueOnce(geminiReply(cafeRequestAi));
    vi.stubGlobal("fetch", fetchMock);
    const { generateAiOutput } = await import("./gemini");
    const out = await generateAiOutput("s", "u");
    expect(out.decisions).toHaveLength(9);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("switches to the fallback model when the main model stays overloaded", async () => {
    process.env.GEMINI_FALLBACK_MODEL = "backup-model";
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("{}", { status: 500 }))
      .mockResolvedValueOnce(new Response("{}", { status: 503 }))
      .mockResolvedValueOnce(geminiReply(cafeRequestAi));
    vi.stubGlobal("fetch", fetchMock);
    const { generateAiOutput } = await import("./gemini");
    const out = await generateAiOutput("s", "u");
    expect(out.decisions).toHaveLength(9);
    expect(String(fetchMock.mock.calls[2][0])).toContain("backup-model");
    delete process.env.GEMINI_FALLBACK_MODEL;
  });

  it("hands a slow main model over to the fallback model", async () => {
    process.env.GEMINI_ATTEMPT_TIMEOUT_MS = "50";
    process.env.GEMINI_FALLBACK_MODEL = "backup-model";
    const hang = (_url: string, init: { signal: AbortSignal }) =>
      new Promise<Response>((_, reject) =>
        init.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" }))),
      );
    const fetchMock = vi.fn().mockImplementationOnce(hang).mockResolvedValueOnce(geminiReply(cafeRequestAi));
    vi.stubGlobal("fetch", fetchMock);
    const { generateAiOutput } = await import("./gemini");
    const out = await generateAiOutput("s", "u");
    expect(out.decisions).toHaveLength(9);
    expect(String(fetchMock.mock.calls[1][0])).toContain("backup-model");
    delete process.env.GEMINI_ATTEMPT_TIMEOUT_MS;
    delete process.env.GEMINI_FALLBACK_MODEL;
  });

  it("asks the backup model too when the main model is slow, and uses the first answer", async () => {
    process.env.GEMINI_HEDGE_MS = "20";
    process.env.GEMINI_FALLBACK_MODEL = "backup-model";
    const slow = () => new Promise<Response>((resolve) => setTimeout(() => resolve(geminiReply(cafeRequestAi)), 300));
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(slow)
      .mockResolvedValueOnce(geminiReply(cafeRequestAi));
    vi.stubGlobal("fetch", fetchMock);
    const { generateAiOutput } = await import("./gemini");
    const started = Date.now();
    const out = await generateAiOutput("s", "u");
    expect(out.decisions).toHaveLength(9);
    expect(Date.now() - started).toBeLessThan(250);
    expect(String(fetchMock.mock.calls[1][0])).toContain("backup-model");
    delete process.env.GEMINI_HEDGE_MS;
    delete process.env.GEMINI_FALLBACK_MODEL;
  });

  it("reports rate limits as retryable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 429 })));
    const { generateAiOutput } = await import("./gemini");
    await expect(generateAiOutput("s", "u")).rejects.toMatchObject({ retryable: true });
  });
});

describe("POST /api/analyze", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  const post = async (body: unknown) => {
    const { POST } = await import("@/app/api/analyze/route");
    return POST(new Request("http://x/api/analyze", { method: "POST", body: JSON.stringify(body) }));
  };

  it("serves the café sample without an AI key", async () => {
    delete process.env.GEMINI_API_KEY;
    const res = await post({ mode: "request", request: cafeSample.request });
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.fromSample).toBe(true);
  });

  it("rejects empty input with a friendly message", async () => {
    const res = await post({ mode: "request", request: "   " });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("Paste a request first");
  });

  it("never invents an analysis for the user's own text when the AI is down", async () => {
    process.env.GEMINI_API_KEY = "k";
    process.env.GEMINI_MODEL = "m";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 503 })));
    const res = await post({ mode: "request", request: "Need a logo for my gym, fast." });
    const data = await res.json();
    expect(data.ok).toBe(false);
    expect(data.retryable).toBe(true);
  });

  it("runs the real AI output through the guardrails", async () => {
    process.env.GEMINI_API_KEY = "k";
    process.env.GEMINI_MODEL = "m";
    const invented = {
      ...cafeRequestAi,
      decisions: cafeRequestAi.decisions.map((d) =>
        d.key === "pages" ? { ...d, status: "confirmed", quote: "five pages" } : d,
      ),
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(geminiReply(invented)));
    const res = await post({ mode: "request", request: cafeSample.request });
    const data = await res.json();
    const pages = data.analysis.decisions.find((d: { key: string }) => d.key === "pages");
    expect(pages.status).toBe("missing");
  });
});
