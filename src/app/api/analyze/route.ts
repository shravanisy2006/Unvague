// POST /api/analyze (module 1) — starter version.
// Today it only checks the input. The Gemini call and the checks
// (modules 2–9) will be added here step by step.
// Rule: never log or store the pasted text.

import { AnalyzeRequestSchema } from "@/lib/types";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body must be JSON." }, { status: 400 });
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  if (!process.env.GEMINI_API_KEY) {
    return Response.json(
      { error: "AI is not connected yet. Add GEMINI_API_KEY to .env.local." },
      { status: 503 },
    );
  }

  // TODO (module 2): call Gemini with AiOutputSchema as the response schema.
  // TODO (modules 3–8): shape check, quote verifier, vague-word rule,
  //                     brief lock, question ranker, score.
  return Response.json({ error: "Analysis is not built yet." }, { status: 501 });
}
