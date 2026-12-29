import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";
import { formatUntrustedInput } from "@/lib/prompt-input";
import {
  EVALUATION_SCHEMA,
  IMPROVED_EVALUATION_SYSTEM_PROMPT,
} from "@/lib/prompts";

export async function POST(request: Request) {
  try {
    const { question, answer } = (await request.json()) as {
      question?: string;
      answer?: string;
    };

    if (!question?.trim() || !answer?.trim()) {
      return NextResponse.json(
        { error: "Lütfen soruyu ve cevabınızı girin." },
        { status: 400 }
      );
    }

    const userPrompt = formatUntrustedInput("MÜLAKAT DEĞERLENDİRMESİ", {
      question,
      answer,
    });

    const { text, model } = await callGemini(userPrompt, {
      systemInstruction: IMPROVED_EVALUATION_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: EVALUATION_SCHEMA,
      temperature: 0.2,
    });

    const data = JSON.parse(text);
    return NextResponse.json({ ...data, model });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Cevap değerlendirmesi sırasında hata oluştu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
