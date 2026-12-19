import { NextResponse } from "next/server";
import {
  createGeminiClient,
  extractJsonFromText,
  formatGeminiError,
  generateContentWithFallback,
  resolveApiKey,
  resolveModel,
  shouldUseDemoMode,
} from "@/lib/gemini";
import {
  FINAL_REPORT_SCHEMA,
  FINAL_REPORT_SYSTEM_PROMPT,
} from "@/lib/prompts/report";
import { buildDemoFinalReport } from "@/lib/mock/demo-data";
import {
  AnswerEvaluationRecord,
  CvChainResult,
  FinalInterviewReport,
  InterviewMessage,
} from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      cvAnalysis?: CvChainResult | null;
      messages?: InterviewMessage[];
      evaluations?: AnswerEvaluationRecord[];
    };

    const evaluations = body.evaluations || [];
    const messages = body.messages || [];
    const cvScore = body.cvAnalysis?.step2GapAnalysis.overallMatchScore ?? 70;
    const model = resolveModel(request);

    if (shouldUseDemoMode(request)) {
      const demo = buildDemoFinalReport({
        cvScore,
        evaluations,
        modelUsed: model,
      });
      return NextResponse.json(demo);
    }

    const apiKey = resolveApiKey(request)!;
    const ai = createGeminiClient(apiKey);

    const transcriptText = messages
      .map(
        (m) =>
          `[${m.role === "interviewer" ? "MÜLAKATÇI" : "ADAY"}]: ${m.content}`
      )
      .join("\n\n");

    const prompt = `CV ANALİZ ÖZETİ:
${JSON.stringify(body.cvAnalysis?.step2GapAnalysis ?? { overallMatchScore: cvScore }, null, 2)}

SORU BAZLI RUBRİK DEĞERLENDİRMELERİ:
${JSON.stringify(evaluations, null, 2)}

MÜLAKAT TRANSKRİPTİ:
${transcriptText || "Transkript boş — yalnızca CV analizi üzerinden temel değerlendirme yap."}

Yukarıdaki verilere dayanarak Final Mülakat Karnesi ve 14 Günlük Gelişim Planını JSON şemasına göre üret.`;

    const { response: resp, usedModel } = await generateContentWithFallback(ai, {
      model,
      contents: prompt,
      config: {
        systemInstruction: FINAL_REPORT_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: FINAL_REPORT_SCHEMA,
        temperature: 0.25,
      },
    });

    const parsed = JSON.parse(
      extractJsonFromText(resp.text || "{}")
    ) as Omit<FinalInterviewReport, "mode" | "modelUsed">;

    const report: FinalInterviewReport = {
      mode: "live",
      modelUsed: usedModel,
      ...parsed,
    };

    return NextResponse.json(report);
  } catch (err) {
    return NextResponse.json(
      {
        error: formatGeminiError(
          err,
          "Final mülakat karnesi oluşturulurken hata oluştu."
        ),
      },
      { status: 500 }
    );
  }
}
