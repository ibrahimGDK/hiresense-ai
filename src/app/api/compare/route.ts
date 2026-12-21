import { NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini";
import {
  EVALUATION_SCHEMA,
  IMPROVED_EVALUATION_SYSTEM_PROMPT,
  OLD_EVALUATION_SYSTEM_PROMPT,
} from "@/lib/prompts";

export async function POST(request: Request) {
  try {
    const { question, answer } = (await request.json()) as {
      question?: string;
      answer?: string;
    };

    if (!question?.trim() || !answer?.trim()) {
      return NextResponse.json(
        { error: "Soru ve cevap boş olamaz." },
        { status: 400 }
      );
    }

    const userPrompt = `MÜLAKAT SORUSU:\n${question}\n\nADAYIN CEVABI:\n${answer}`;

    const tOld = Date.now();
    const oldPromise = callGemini(userPrompt, {
      systemInstruction: OLD_EVALUATION_SYSTEM_PROMPT,
      temperature: 0.8,
    }).then((res) => ({ ...res, latencyMs: Date.now() - tOld }));

    const tNew = Date.now();
    const newPromise = callGemini(userPrompt, {
      systemInstruction: IMPROVED_EVALUATION_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: EVALUATION_SCHEMA,
      temperature: 0.2,
    }).then((res) => ({
      ...res,
      parsed: JSON.parse(res.text),
      latencyMs: Date.now() - tNew,
    }));

    const [oldResult, improvedResult] = await Promise.all([
      oldPromise,
      newPromise,
    ]);

    return NextResponse.json({
      oldPrompt: {
        systemPrompt: OLD_EVALUATION_SYSTEM_PROMPT,
        rawText: oldResult.text,
        model: oldResult.model,
        latencyMs: oldResult.latencyMs,
      },
      improvedPrompt: {
        systemPrompt: IMPROVED_EVALUATION_SYSTEM_PROMPT,
        rawText: improvedResult.text,
        parsed: improvedResult.parsed,
        model: improvedResult.model,
        latencyMs: improvedResult.latencyMs,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Karşılaştırma sırasında hata oluştu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
