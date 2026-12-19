"use client";

import {
  Award,
  CalendarDays,
  CheckCircle2,
  Download,
  Loader2,
  Sparkles,
  Target,
  AlertTriangle,
} from "lucide-react";
import { FinalInterviewReport } from "@/lib/types";

interface FinalReportTabProps {
  report: FinalInterviewReport | null;
  loading: boolean;
  error: string | null;
  evalCount: number;
  hasCvAnalysis: boolean;
  onGenerateReport: () => void;
}

export function FinalReportTab({
  report,
  loading,
  error,
  evalCount,
  hasCvAnalysis,
  onGenerateReport,
}: FinalReportTabProps) {
  const downloadMarkdown = () => {
    if (!report) return;
    const md = [
      `# HireSense AI — Final Teknik Mülakat Karnesi`,
      ``,
      `- **Genel Hazırbulunuşluk Skoru:** ${report.overallHireReadinessScore}/100`,
      `- **Değerlendirme Kararı:** ${report.verdict}`,
      `- **Model:** ${report.modelUsed}`,
      ``,
      `## Yönetici Özeti`,
      report.executiveSummary,
      ``,
      `## Yetkinlik Kırılımı`,
      ...report.competencies.map(
        (c) =>
          `### ${c.competency} (${c.score}/100)\n- **Kanıt:** ${c.evidence}\n- **Öneri:** ${c.recommendation}\n`
      ),
      `## Öne Çıkan Güçlü Yönler`,
      ...report.topStrengths.map((s) => `- ${s}`),
      ``,
      `## Öncelikli Gelişim Alanları`,
      ...report.priorityWeaknesses.map((w) => `- ${w}`),
      ``,
      `## 14 Günlük Kişiselleştirilmiş Çalışma Planı`,
      ...report.studyPlan14Days.map(
        (d) =>
          `### ${d.days}: ${d.focusTopic}\n- **Görev:** ${d.concreteTask}\n- **Somut Çıktı:** ${d.deliverable}\n`
      ),
      `## Koç Notu`,
      report.closingCoachNote,
    ].join("\n");

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hiresense-mulakat-karnesi.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Zincirleme Sentez + Structured Output (JSON Schema)
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Final Mülakat Karnesi & 14 Günlük Gelişim Planı
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              CV analiz verileri ({hasCvAnalysis ? "mevcut" : "henüz yok"}) ve
              kaydedilen {evalCount} teknik mülakat değerlendirmesi birleştirilerek
              kanıta dayalı karne üretilir.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {report && (
              <button
                type="button"
                onClick={downloadMarkdown}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                Markdown İndir
              </button>
            )}
            <button
              type="button"
              disabled={loading}
              onClick={onGenerateReport}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Karne Üretiliyor...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {report ? "Karneyi Yeniden Üret" : "Final Karneyi Oluştur"}
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </section>

      {!report ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Award className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-base font-bold text-slate-900">
            Henüz Final Karne Oluşturulmadı
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Mülakat oturumunda birkaç soru yanıtladıktan sonra (veya doğrudan
            CV analizi sonrası) yukarıdaki butona basarak kapsamlı gelişim
            karnenizi oluşturabilirsiniz.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Üst Skor & Karar Kartı */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      report.verdict === "Güçlü Uyum"
                        ? "bg-emerald-100 text-emerald-800"
                        : report.verdict === "Koşullu Uyum"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    Karar: {report.verdict}
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {report.modelUsed}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Yönetici Özeti
                </h3>
                <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
                  {report.executiveSummary}
                </p>
              </div>

              <div className="shrink-0 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-6 py-4 text-center">
                <div className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                  Hazırbulunuşluk
                </div>
                <div className="mt-1 font-mono text-4xl font-extrabold text-indigo-700">
                  {report.overallHireReadinessScore}
                  <span className="text-base font-medium text-indigo-400">
                    /100
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Yetkinlik Kırılımı */}
          <div className="grid gap-4 md:grid-cols-2">
            {report.competencies.map((comp, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900">
                    {comp.competency}
                  </h4>
                  <span className="font-mono text-sm font-bold text-indigo-700">
                    {comp.score}/100
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      comp.score >= 75
                        ? "bg-emerald-500"
                        : comp.score >= 50
                          ? "bg-amber-500"
                          : "bg-rose-500"
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, comp.score))}%` }}
                  />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">Kanıt:</span>{" "}
                  {comp.evidence}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-indigo-800">
                  <span className="font-semibold">Aksiyon:</span>{" "}
                  {comp.recommendation}
                </p>
              </div>
            ))}
          </div>

          {/* Güçlü & Zayıf Yönler */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Öne Çıkan Güçlü Yönler
              </div>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {report.topStrengths.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                <Target className="h-4 w-4 text-amber-600" />
                Öncelikli Gelişim Alanları
              </div>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {report.priorityWeaknesses.map((w, i) => (
                  <li key={i}>• {w}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 14 Günlük Çalışma Planı */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900">
              <CalendarDays className="h-5 w-5 text-indigo-600" />
              14 Günlük Kişiselleştirilmiş Gelişim Planı
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {report.studyPlan14Days.map((block, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700">
                      {block.days}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {block.focusTopic}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                    {block.concreteTask}
                  </p>
                  <div className="mt-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-600">
                    <span className="font-semibold text-emerald-700">
                      Somut Çıktı:
                    </span>{" "}
                    {block.deliverable}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-indigo-950">
              <span className="font-bold">Koç Notu:</span>{" "}
              {report.closingCoachNote}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
