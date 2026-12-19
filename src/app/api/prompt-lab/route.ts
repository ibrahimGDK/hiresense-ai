import { NextResponse } from "next/server";
import {
  createGeminiClient,
  formatGeminiError,
  generateContentWithFallback,
  resolveApiKey,
  resolveModel,
  shouldUseDemoMode,
} from "@/lib/gemini";
import {
  evaluateLabOutput,
  LAB_V3_SCHEMA,
  PROMPT_VERSIONS,
} from "@/lib/prompts/lab-versions";
import {
  buildDemoLabComparison,
  PROMPT_LAB_SCENARIOS,
} from "@/lib/mock/demo-data";
import {
  PromptLabComparisonResult,
  PromptLabScenario,
  PromptLabVersionOutput,
  PromptVersionId,
} from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      scenarioId?: string;
      customScenario?: PromptLabScenario;
    };

    const scenario =
      body.customScenario ||
      PROMPT_LAB_SCENARIOS.find((s) => s.id === body.scenarioId) ||
      PROMPT_LAB_SCENARIOS[0];

    const model = resolveModel(request);

    if (shouldUseDemoMode(request)) {
      const demo = buildDemoLabComparison(scenario, model);
      return NextResponse.json(demo);
    }

    const apiKey = resolveApiKey(request)!;
    const ai = createGeminiClient(apiKey);

    const versionIds: PromptVersionId[] = ["v1", "v2", "v3"];
    let effectiveModelUsed = model;

    const versions: PromptLabVersionOutput[] = await Promise.all(
      versionIds.map(async (v) => {
        const spec = PROMPT_VERSIONS[v];
        const systemPrompt = spec.buildSystemPrompt(scenario);
        const userPrompt = spec.buildUserPrompt(scenario);
        const start = Date.now();

        const { response: resp, usedModel } =
          await generateContentWithFallback(ai, {
            model,
            contents: userPrompt,
            config: {
              systemInstruction: systemPrompt,
              temperature: spec.temperature,
              ...(spec.useStrictSchema
                ? {
                    responseMimeType: "application/json",
                    responseSchema: LAB_V3_SCHEMA,
                  }
                : {}),
            },
          });
        effectiveModelUsed = usedModel;

        const latencyMs = Date.now() - start;
        const rawOutput = resp.text?.trim() || "";
        const evaluated = evaluateLabOutput(
          v,
          scenario,
          rawOutput,
          latencyMs,
          systemPrompt.length + userPrompt.length
        );

        return {
          version: v,
          label: spec.label,
          techniques: spec.techniques,
          systemPromptPreview: systemPrompt,
          rawOutput,
          parsedSummary: evaluated.parsedSummary,
          metrics: evaluated.metrics,
        };
      })
    );

    const result: PromptLabComparisonResult = {
      mode: "live",
      modelUsed: effectiveModelUsed,
      scenarioId: scenario.id,
      versions,
    };

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error: formatGeminiError(
          err,
          "Prompt Lab karşılaştırması sırasında hata oluştu."
        ),
      },
      { status: 500 }
    );
  }
}
