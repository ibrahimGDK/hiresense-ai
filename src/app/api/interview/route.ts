import { NextResponse } from "next/server";
import type { Content } from "@google/genai";
import {
  createGeminiClient,
  formatGeminiError,
  generateContentWithFallback,
  resolveApiKey,
  resolveModel,
  shouldUseDemoMode,
} from "@/lib/gemini";
import { retrieveGroundedRubricContext } from "@/lib/knowledge/rubrics";
import {
  buildInterviewSystemPrompt,
  INTERVIEW_TOOL_DECLARATIONS,
} from "@/lib/prompts/interview";
import { buildDemoInterviewReply } from "@/lib/mock/demo-data";
import {
  AnswerEvaluationRecord,
  InterviewRequestPayload,
  InterviewResponsePayload,
  ToolCallTrace,
} from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as InterviewRequestPayload;
    const candidateMessage = (body.candidateMessage || "").trim();

    if (!candidateMessage && !body.requestHint) {
      return NextResponse.json(
        { error: "Aday mesajı boş olamaz." },
        { status: 400 }
      );
    }

    const model = resolveModel(request);

    if (shouldUseDemoMode(request)) {
      const demo = buildDemoInterviewReply({
        candidateMessage: body.requestHint
          ? "Bu soru için küçük bir ipucu alabilir miyim?"
          : candidateMessage,
        requestHint: body.requestHint,
        questionPlan: body.questionPlan || [],
        evaluationsCount: body.evaluationsSoFar?.length || 0,
        modelUsed: model,
      });
      return NextResponse.json(demo);
    }

    const apiKey = resolveApiKey(request)!;
    const ai = createGeminiClient(apiKey);

    const { formattedContext } = retrieveGroundedRubricContext(
      body.roleTrack || "backend",
      body.seniority || "mid",
      `${body.jobDescription || ""} ${body.cvText || ""}`
    );

    const systemInstruction = buildInterviewSystemPrompt({
      personaId: body.personaId || "architect",
      roleTrack: body.roleTrack || "backend",
      seniority: body.seniority || "mid",
      rubricContext: formattedContext,
      questionPlan: body.questionPlan || [],
      evaluationsSoFar: body.evaluationsSoFar || [],
    });

    const historyContents: Content[] = (body.messages || []).map((m) => ({
      role: m.role === "candidate" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const finalUserText = body.requestHint
      ? `[İPUCU TALEBİ] Aday cevabı doğrudan istemiyor; lütfen provide_structured_hint aracını çağırarak yönlendirici bir ipucu ver. Aday notu: ${candidateMessage || "Bu noktada biraz tıkandım, küçük bir ipucu alabilir miyim?"}`
      : `<candidate_answer>\n${candidateMessage}\n</candidate_answer>`;

    const contents: Content[] = [
      ...historyContents,
      {
        role: "user",
        parts: [{ text: finalUserText }],
      },
    ];

    const { response: firstTurn, usedModel: m1 } =
      await generateContentWithFallback(ai, {
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.35,
          tools: [{ functionDeclarations: INTERVIEW_TOOL_DECLARATIONS }],
        },
      });

    const toolCalls: ToolCallTrace[] = [];
    let newEvaluation: AnswerEvaluationRecord | undefined;
    let hint: InterviewResponsePayload["hint"];
    let interviewConcluded = false;
    let conclusionReason: string | undefined;

    const now = new Date().toISOString();
    const calls = firstTurn.functionCalls || [];

    if (calls.length > 0) {
      const toolResponseParts = calls.map((call, idx) => {
        const name = call.name as ToolCallTrace["toolName"];
        const args = (call.args || {}) as Record<string, unknown>;

        toolCalls.push({
          id: `tc-${Date.now()}-${idx}`,
          toolName: name,
          args,
          timestamp: now,
        });

        if (name === "record_answer_evaluation") {
          newEvaluation = {
            questionTopic: String(args.questionTopic || "Teknik Soru"),
            evidenceQuote: String(args.evidenceQuote || ""),
            reasoning: String(args.reasoning || ""),
            technicalAccuracy: Number(args.technicalAccuracy ?? 5),
            depthAndTradeoffs: Number(args.depthAndTradeoffs ?? 5),
            communicationClarity: Number(args.communicationClarity ?? 5),
            overallScore: Number(args.overallScore ?? 5),
            missedKeyPoints: Array.isArray(args.missedKeyPoints)
              ? args.missedKeyPoints.map(String)
              : [],
            nextDifficulty:
              args.nextDifficulty === "easier" ||
              args.nextDifficulty === "harder"
                ? args.nextDifficulty
                : "same",
          };
        } else if (name === "provide_structured_hint") {
          hint = {
            level: Number(args.level ?? 1),
            conceptPointer: String(args.conceptPointer || "Temel Kavram"),
            hintText: String(args.hintText || ""),
          };
        } else if (name === "conclude_interview") {
          interviewConcluded = true;
          conclusionReason = String(
            args.reason || "Mülakat turu tamamlandı."
          );
        }

        return {
          functionResponse: {
            name: call.name || "unknown_tool",
            response: {
              status: "recorded",
              acknowledged: true,
            },
          },
        };
      });

      const modelCandidateContent = firstTurn.candidates?.[0]?.content;
      const followUpContents: Content[] = [
        ...contents,
        ...(modelCandidateContent ? [modelCandidateContent] : []),
        {
          role: "user",
          parts: toolResponseParts,
        },
      ];

      const { response: secondTurn, usedModel: m2 } =
        await generateContentWithFallback(ai, {
          model,
          contents: followUpContents,
          config: {
            systemInstruction,
            temperature: 0.4,
          },
        });

      const replyText =
        secondTurn.text?.trim() ||
        firstTurn.text?.trim() ||
        "Değerlendirmeni kaydettim. Bir sonraki teknik başlığa geçebiliriz.";

      const payload: InterviewResponsePayload = {
        mode: "live",
        modelUsed: m2,
        reply: replyText,
        toolCalls,
        newEvaluation,
        hint,
        interviewConcluded,
        conclusionReason,
      };
      return NextResponse.json(payload);
    }

    const payload: InterviewResponsePayload = {
      mode: "live",
      modelUsed: m1,
      reply:
        firstTurn.text?.trim() ||
        "Merhaba, teknik mülakata hazırsan ilk sorumuzla başlayalım.",
      toolCalls: [],
      interviewConcluded: false,
    };
    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      {
        error: formatGeminiError(
          err,
          "Mülakat yanıtı üretilirken hata oluştu."
        ),
      },
      { status: 500 }
    );
  }
}
