import { NextResponse } from "next/server";
import { callGemini, PRIMARY_MODEL } from "@/lib/gemini";
import { formatUntrustedInput } from "@/lib/prompt-input";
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

    const userPrompt = formatUntrustedInput("MÜLAKAT DEĞERLENDİRMESİ", {
      question,
      answer,
    });

    const runPair = (model?: string) => {
      const tOld = Date.now();
      const oldPromise = callGemini(
          userPrompt,
          {
            systemInstruction: OLD_EVALUATION_SYSTEM_PROMPT,
            temperature: 0.8,
          },
          model
        ).then((result) => ({ ...result, latencyMs: Date.now() - tOld }));
      const tNew = Date.now();
      const improvedPromise = callGemini(
          userPrompt,
          {
            systemInstruction: IMPROVED_EVALUATION_SYSTEM_PROMPT,
            responseMimeType: "application/json",
            responseSchema: EVALUATION_SCHEMA,
            temperature: 0.2,
          },
          model
        ).then((result) => ({ ...result, latencyMs: Date.now() - tNew }));
      return Promise.all([oldPromise, improvedPromise]);
    };

    let pair: Awaited<ReturnType<typeof runPair>>;
    try {
      pair = await runPair(PRIMARY_MODEL);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (!/503|UNAVAILABLE|high demand|overloaded/i.test(message)) throw err;
      pair = await runPair("gemini-3-flash-preview");
    }
    const [oldResult, improvedResponse] = pair;
    const improvedResult = {
      ...improvedResponse,
      parsed: JSON.parse(improvedResponse.text),
    };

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
