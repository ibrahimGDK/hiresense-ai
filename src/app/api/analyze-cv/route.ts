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
import { retrieveGroundedRubricContext } from "@/lib/knowledge/rubrics";
import {
  buildStep1UserPrompt,
  buildStep2UserPrompt,
  buildStep3UserPrompt,
  STEP1_JOB_PARSE_SCHEMA,
  STEP1_JOB_PARSE_SYSTEM_PROMPT,
  STEP2_CV_GAP_SCHEMA,
  STEP2_CV_GAP_SYSTEM_PROMPT,
  STEP3_QUESTION_PLAN_SCHEMA,
  STEP3_QUESTION_PLAN_SYSTEM_PROMPT,
} from "@/lib/prompts/cv-chain";
import { buildDemoCvChainResult } from "@/lib/mock/demo-data";
import {
  CvChainResult,
  CvGapAnalysis,
  JobRequirementExtraction,
  PlannedInterviewQuestion,
  RoleTrack,
  SeniorityLevel,
} from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      cvText?: string;
      jobDescription?: string;
      roleTrack?: RoleTrack;
      seniority?: SeniorityLevel;
    };

    const cvText = (body.cvText || "").trim();
    const jobDescription = (body.jobDescription || "").trim();
    const roleTrack: RoleTrack = body.roleTrack || "backend";
    const seniority: SeniorityLevel = body.seniority || "mid";

    if (cvText.length < 20 || jobDescription.length < 20) {
      return NextResponse.json(
        {
          error:
            "Lütfen hem CV hem de iş ilanı alanına en az 20 karakterlik metin girin.",
        },
        { status: 400 }
      );
    }

    const model = resolveModel(request);

    if (shouldUseDemoMode(request)) {
      const demo = buildDemoCvChainResult(
        cvText,
        jobDescription,
        roleTrack,
        seniority,
        model
      );
      return NextResponse.json(demo);
    }

    const apiKey = resolveApiKey(request)!;
    const ai = createGeminiClient(apiKey);
    const totalStart = Date.now();
    let lastUsedModel = model;

    // --- ZİNCİR ADIM 1: İŞ İLANI AYRIŞTIRMA ---
    const s1Start = Date.now();
    const { response: step1Resp, usedModel: m1 } =
      await generateContentWithFallback(ai, {
        model,
        contents: buildStep1UserPrompt(jobDescription, roleTrack, seniority),
        config: {
          systemInstruction: STEP1_JOB_PARSE_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseSchema: STEP1_JOB_PARSE_SCHEMA,
          temperature: 0.1,
        },
      });
    lastUsedModel = m1;
    const step1JobRequirements = JSON.parse(
      extractJsonFromText(step1Resp.text || "{}")
    ) as JobRequirementExtraction;
    const step1Duration = Date.now() - s1Start;

    // --- MINI-RAG: KURUMSAL RUBRİK BAĞLAMI GETİRME ---
    const effectiveTrack = step1JobRequirements.detectedTrack || roleTrack;
    const effectiveSeniority = step1JobRequirements.seniority || seniority;
    const { rubric, formattedContext, matchedCriteriaCount } =
      retrieveGroundedRubricContext(
        effectiveTrack,
        effectiveSeniority,
        `${jobDescription} ${cvText}`
      );

    // --- ZİNCİR ADIM 2: KANIT TEMELLİ CV-İLAN BOŞLUK ANALİZİ ---
    const s2Start = Date.now();
    const step1JsonString = JSON.stringify(step1JobRequirements, null, 2);
    const { response: step2Resp, usedModel: m2 } =
      await generateContentWithFallback(ai, {
        model,
        contents: buildStep2UserPrompt(cvText, step1JsonString, formattedContext),
        config: {
          systemInstruction: STEP2_CV_GAP_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseSchema: STEP2_CV_GAP_SCHEMA,
          temperature: 0.2,
        },
      });
    lastUsedModel = m2;
    const step2GapAnalysis = JSON.parse(
      extractJsonFromText(step2Resp.text || "{}")
    ) as CvGapAnalysis;
    const step2Duration = Date.now() - s2Start;

    // --- ZİNCİR ADIM 3: KİŞİSELLEŞTİRİLMİŞ MÜLAKAT SORU PLANI ---
    const s3Start = Date.now();
    const step2JsonString = JSON.stringify(step2GapAnalysis, null, 2);
    const { response: step3Resp, usedModel: m3 } =
      await generateContentWithFallback(ai, {
        model,
        contents: buildStep3UserPrompt(
          step1JsonString,
          step2JsonString,
          formattedContext
        ),
        config: {
          systemInstruction: STEP3_QUESTION_PLAN_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseSchema: STEP3_QUESTION_PLAN_SCHEMA,
          temperature: 0.35,
        },
      });
    lastUsedModel = m3;
    const step3Parsed = JSON.parse(
      extractJsonFromText(step3Resp.text || '{"questions":[]}')
    ) as { questions: PlannedInterviewQuestion[] };
    const step3Duration = Date.now() - s3Start;

    const result: CvChainResult = {
      mode: "live",
      modelUsed: lastUsedModel,
      retrievedRubricTitle: rubric.title,
      retrievedRubricCriteriaCount: matchedCriteriaCount,
      timingsMs: {
        step1JobParse: step1Duration,
        step2GapAnalysis: step2Duration,
        step3QuestionPlan: step3Duration,
        total: Date.now() - totalStart,
      },
      step1JobRequirements,
      step2GapAnalysis,
      step3QuestionPlan: step3Parsed.questions || [],
    };

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error: formatGeminiError(
          err,
          "CV analiz zinciri sırasında beklenmeyen bir hata oluştu."
        ),
      },
      { status: 500 }
    );
  }
}
