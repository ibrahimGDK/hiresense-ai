import { GoogleGenAI } from "@google/genai";

export const ALLOWED_GEMINI_MODELS = [
  {
    id: "gemini-3.5-flash-lite",
    label: "Gemini 3.5 Flash-Lite (Önerilen — Hızlı & Güncel)",
    description:
      "Structured Output, Tool Calling ve Türkçe akıl yürütme için en hızlı ve ücretsiz katmanda en kararlı güncel model.",
  },
  {
    id: "gemini-3.5-flash",
    label: "Gemini 3.5 Flash (Derin Analiz)",
    description:
      "Daha kapsamlı teknik rubrik değerlendirmesi ve karmaşık sistem tasarımı mülakatları için güçlü model.",
  },
  {
    id: "gemini-3-flash-preview",
    label: "Gemini 3 Flash Preview (Alternatif)",
    description:
      "Prompt Lab A/B karşılaştırmaları ve farklı model davranışlarını test etmek için hızlı alternatif.",
  },
  {
    id: "gemini-3.1-flash-lite",
    label: "Gemini 3.1 Flash-Lite (Yedek Hızlı)",
    description:
      "Yoğun saatlerde yüksek erişilebilirlik sağlayan hafif ve hızlı alternatif model.",
  },
] as const;

const ENV_MODEL = process.env.GEMINI_MODEL?.trim();

export const DEFAULT_GEMINI_MODEL =
  ENV_MODEL && ALLOWED_GEMINI_MODELS.some((m) => m.id === ENV_MODEL)
    ? ENV_MODEL
    : "gemini-3.5-flash-lite";

const FALLBACK_MODEL_ORDER = [
  "gemini-3.5-flash-lite",
  "gemini-3-flash-preview",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
] as const;

export function resolveApiKey(request?: Request): string | null {
  const headerKey = request?.headers.get("x-gemini-api-key")?.trim();
  if (headerKey && headerKey.length > 10) {
    return headerKey;
  }
  const envKey = process.env.GEMINI_API_KEY?.trim();
  if (envKey && envKey !== "your_gemini_api_key_here" && envKey.length > 10) {
    return envKey;
  }
  return null;
}

export function resolveModel(request?: Request): string {
  const headerModel = request?.headers.get("x-gemini-model")?.trim();
  if (
    headerModel &&
    ALLOWED_GEMINI_MODELS.some((m) => m.id === headerModel)
  ) {
    return headerModel;
  }
  return DEFAULT_GEMINI_MODEL;
}

export function shouldUseDemoMode(request?: Request): boolean {
  const headerDemo = request?.headers.get("x-demo-mode");
  if (headerDemo === "true") return true;
  const apiKey = resolveApiKey(request);
  return !apiKey;
}

export function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({ apiKey });
}

function isRetryableGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /503|UNAVAILABLE|high demand|overloaded|429|RESOURCE_EXHAUSTED|temporarily|rate limit/i.test(
    msg
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type GenerateParams = Parameters<GoogleGenAI["models"]["generateContent"]>[0];
type GenerateResult = Awaited<
  ReturnType<GoogleGenAI["models"]["generateContent"]>
>;

/**
 * Dayanıklı Gemini Çağrısı (Retry + Otomatik Yedek Model Fallback):
 * Seçili model 503 (yüksek yoğunluk) veya geçici 429 döndürürse kısa bekleme
 * sonrası tekrar dener; hâlâ yoğunluk varsa otomatik olarak yedek modele geçer.
 */
export async function generateContentWithFallback(
  ai: GoogleGenAI,
  params: GenerateParams
): Promise<{ response: GenerateResult; usedModel: string }> {
  const primaryModel = params.model;
  const modelChain = [
    primaryModel,
    ...FALLBACK_MODEL_ORDER.filter((m) => m !== primaryModel),
  ];

  let lastError: unknown;

  for (let i = 0; i < modelChain.length; i++) {
    const candidateModel = modelChain[i];
    const maxAttempts = i === 0 ? 2 : 1;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await ai.models.generateContent({
          ...params,
          model: candidateModel,
        });
        return {
          response,
          usedModel:
            candidateModel === primaryModel
              ? candidateModel
              : `${candidateModel} (otomatik yedek)`,
        };
      } catch (err) {
        lastError = err;
        if (!isRetryableGeminiError(err)) {
          throw err;
        }
        if (attempt < maxAttempts) {
          await sleep(750 * attempt);
        }
      }
    }
  }

  throw lastError;
}

export function formatGeminiError(err: unknown, fallbackMessage: string): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (/503|UNAVAILABLE|high demand|overloaded/i.test(raw)) {
    return "Google Gemini sunucularında geçici yoğunluk (503) var; yedek modeller de denendi. Lütfen birkaç saniye sonra tekrar deneyin veya Ayarlar'dan geçici olarak Demo Modu'nu kullanın.";
  }
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(raw)) {
    return "Gemini API ücretsiz kullanım kotasına (429) ulaşıldı. Bir dakika bekleyip tekrar deneyin veya Ayarlar'dan başka bir Flash-Lite modeli seçin.";
  }
  if (/401|403|API_KEY_INVALID|permission/i.test(raw)) {
    return "Gemini API anahtarı geçersiz veya yetkisiz görünüyor. Lütfen .env.local dosyasını veya Ayarlar ekranındaki anahtarı kontrol edin.";
  }
  return raw || fallbackMessage;
}

export function extractJsonFromText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}
