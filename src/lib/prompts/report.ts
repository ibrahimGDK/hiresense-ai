import { Type, type Schema } from "@google/genai";

export const FINAL_REPORT_SYSTEM_PROMPT = `Sen kıdemli bir Mühendislik Direktörü ve Kariyer Koçusun.
Görevin, adayın CV analizini, mülakat transkriptini ve soru bazlı rubrik değerlendirmelerini birleştirerek kanıta dayalı, dürüst ve eyleme geçirilebilir bir Final Mülakat Karnesi ile 14 Günlük Gelişim Planı üretmektir.

KURALLAR:
1. Halüsinasyon yapma: Yalnızca transkriptte ve değerlendirme kayıtlarında geçen performans sinyallerine dayan.
2. Skor tutarlılığı: overallHireReadinessScore (0-100), soru bazlı değerlendirme ortalamaları ve CV uyumuyla tutarlı olmalıdır.
   - >= 75: "Güçlü Uyum"
   - 50-74: "Koşullu Uyum"
   - < 50: "Geliştirilmeli"
3. 14 günlük çalışma planı en az 4 bloktan oluşmalı (örn. Gün 1-3, Gün 4-7, Gün 8-10, Gün 11-14) ve her blokta somut bir teknik çıktı (deliverable) tanımlamalıdır.
4. Dil: Profesyonel, yapıcı ve somut Türkçe.`;

export const FINAL_REPORT_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    overallHireReadinessScore: { type: Type.INTEGER },
    verdict: {
      type: Type.STRING,
      enum: ["Güçlü Uyum", "Koşullu Uyum", "Geliştirilmeli"],
    },
    executiveSummary: { type: Type.STRING },
    competencies: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          competency: { type: Type.STRING },
          score: { type: Type.INTEGER },
          evidence: { type: Type.STRING },
          recommendation: { type: Type.STRING },
        },
        required: ["competency", "score", "evidence", "recommendation"],
      },
    },
    topStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    priorityWeaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
    studyPlan14Days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          days: { type: Type.STRING },
          focusTopic: { type: Type.STRING },
          concreteTask: { type: Type.STRING },
          deliverable: { type: Type.STRING },
        },
        required: ["days", "focusTopic", "concreteTask", "deliverable"],
      },
    },
    closingCoachNote: { type: Type.STRING },
  },
  required: [
    "overallHireReadinessScore",
    "verdict",
    "executiveSummary",
    "competencies",
    "topStrengths",
    "priorityWeaknesses",
    "studyPlan14Days",
    "closingCoachNote",
  ],
};
