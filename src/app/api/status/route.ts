import { NextResponse } from "next/server";
import { DEFAULT_GEMINI_MODEL, resolveApiKey } from "@/lib/gemini";

export async function GET() {
  const hasServerApiKey = Boolean(resolveApiKey());
  return NextResponse.json({
    hasServerApiKey,
    defaultModel: DEFAULT_GEMINI_MODEL,
  });
}
