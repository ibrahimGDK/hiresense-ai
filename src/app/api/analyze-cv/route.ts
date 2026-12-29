import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";
import { formatUntrustedInput } from "@/lib/prompt-input";
import {
  CV_ANALYSIS_SCHEMA,
  CV_ANALYSIS_SYSTEM_PROMPT,
} from "@/lib/prompts";

export async function POST(request: Request) {
  try {
    const { jobDescription, cvText } = (await request.json()) as {
      jobDescription?: string;
      cvText?: string;
    };

    if (!jobDescription?.trim() || !cvText?.trim()) {
      return NextResponse.json(
        { error: "Lütfen hem iş ilanı hem de CV metnini doldurun." },
        { status: 400 }
      );
    }

    const userPrompt = formatUntrustedInput("CV UYUM ANALİZİ", {
      jobDescription,
      cvText,
    });

    const { text, model } = await callGemini(userPrompt, {
      systemInstruction: CV_ANALYSIS_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: CV_ANALYSIS_SCHEMA,
      temperature: 0.2,
    });

    const data = JSON.parse(text);
    return NextResponse.json({ ...data, model });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "CV analizi sırasında hata oluştu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
