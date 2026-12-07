import { NextResponse } from "next/server";
import { aiConfigured } from "@/engine/gemini";

export async function GET() {
  return NextResponse.json({
    ok: true,
    aiConfigured: aiConfigured(),
    time: new Date().toISOString(),
  });
}