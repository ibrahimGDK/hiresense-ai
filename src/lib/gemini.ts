import { GoogleGenAI } from "@google/genai";

export const PRIMARY_MODEL = "gemini-3.5-flash-lite";
const BACKUP_MODEL = "gemini-3-flash-preview";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error(
      "GEMINI_API_KEY bulunamadı. Lütfen proje kökünde .env.local dosyasına anahtarınızı ekleyin."
    );
  }
  return new GoogleGenAI({ apiKey });
}

type GenerateConfig = Parameters<
  GoogleGenAI["models"]["generateContent"]
>[0]["config"];

/**
 * Gemini API çağrısı yapar. Ana modelde geçici yoğunluk (503) olursa
 * otomatik olarak yedek modele geçer.
 */
export async function callGemini(
  contents: string,
  config?: GenerateConfig,
  pinnedModel?: string
) {
  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: pinnedModel ?? PRIMARY_MODEL,
      contents,
      config,
    });
    return {
      text: response.text?.trim() || "",
      model: pinnedModel ?? PRIMARY_MODEL,
    };
  } catch (err) {
    if (pinnedModel) throw err;
    const message = err instanceof Error ? err.message : String(err);
    if (/503|UNAVAILABLE|high demand|overloaded/i.test(message)) {
      const response = await ai.models.generateContent({
        model: BACKUP_MODEL,
        contents,
        config,
      });
      return { text: response.text?.trim() || "", model: BACKUP_MODEL };
    }
    throw err;
  }
}
