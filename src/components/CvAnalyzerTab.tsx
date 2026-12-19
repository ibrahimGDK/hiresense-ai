"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  GitBranch,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { SAMPLE_CV_PRESETS } from "@/lib/mock/demo-data";
import {
  CvChainResult,
  RoleTrack,
  SeniorityLevel,
} from "@/lib/types";

interface CvAnalyzerTabProps {
  cvText: string;
  jobDescription: string;
  roleTrack: RoleTrack;
  seniority: SeniorityLevel;
  result: CvChainResult | null;
  loading: boolean;
  error: string | null;
  onChangeCv: (v: string) => void;
  onChangeJob: (v: string) => void;
  onChangeTrack: (v: RoleTrack) => void;
  onChangeSeniority: (v: SeniorityLevel) => void;
  onRunAnalysis: () => void;
  onProceedToInterview: () => void;
}

export function CvAnalyzerTab({
  cvText,
  jobDescription,
  roleTrack,
  seniority,
  result,
  loading,
  error,
  onChangeCv,
  onChangeJob,
  onChangeTrack,
  onChangeSeniority,
  onRunAnalysis,
  onProceedToInterview,
}: CvAnalyzerTabProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>("backend-mid");

  const applyPreset = (id: string) => {
    const preset = SAMPLE_CV_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setSelectedPreset(id);
    onChangeTrack(preset.track);
    onChangeSeniority(preset.seniority);
    onChangeJob(preset.jobDescription);
    onChangeCv(preset.cvText);
  };

  return (
    <div className="space-y-6">
      {/* Üst Bilgi & Hazır Senaryo Seçici */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              <GitBranch className="h-3.5 w-3.5" />
              3 Aşamalı Prompt Chaining + Mini-RAG Rubrik + Structured Output
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              CV & İş İlanı Uyum Analizi
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Sistem önce iş ilanından zorunlu becerileri ayrıştırır, kurumsal
              değerlendirme rubriğini bağlama enjekte eder, ardından kanıt
              temelli boşluk analizi ve kişiselleştirilmiş mülakat soruları üretir.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {SAMPLE_CV_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                  selectedPreset === preset.id
                    ? "border-indigo-500 bg-indigo-50 text-indigo-900"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="font-semibold">{preset.label}</div>
                <div className="text-[11px] text-slate-500">{preset.badge}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Form Alanları */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Hedef İş İlanı
              </label>
              <div className="flex gap-2">
                <select
                  value={roleTrack}
                  onChange={(e) => onChangeTrack(e.target.value as RoleTrack)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500"
                >
                  <option value="backend">Backend</option>
                  <option value="frontend">Frontend</option>
                  <option value="fullstack">Full-Stack</option>
                  <option value="ai-ml">AI / LLM</option>
                </select>
                <select
                  value={seniority}
                  onChange={(e) =>
                    onChangeSeniority(e.target.value as SeniorityLevel)
                  }
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500"
                >
                  <option value="junior">Junior</option>
                  <option value="mid">Mid-Level</option>
                  <option value="senior">Senior</option>
                </select>
              </div>
            </div>
            <textarea
              rows={9}
              value={jobDescription}
              onChange={(e) => onChangeJob(e.target.value)}
              placeholder="Hedef pozisyonun iş ilanını yapıştırın..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Aday CV Metni
              </label>
              <span className="text-[11px] text-slate-400">
                Prompt Injection koruması aktif
              </span>
            </div>
            <textarea
              rows={9}
              value={cvText}
              onChange={(e) => onChangeCv(e.target.value)}
              placeholder="Adayın özgeçmiş metnini, projelerini ve deneyimlerini yapıştırın..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            Çalıştırılacak zincir:{" "}
            <span className="font-mono font-medium text-slate-700">
              Step1(JobParse) → Mini-RAG(Rubrik) → Step2(GapAnalysis) → Step3(QuestionPlan)
            </span>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onRunAnalysis}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                3 Aşamalı Zincir Çalışıyor...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                CV & İlanı Analiz Et
              </>
            )}
          </button>
        </div>
      </section>

      {/* Sonuçlar */}
      {result && (
        <div className="space-y-6">
          {/* Prompt Chaining Zamanlama & Rubrik Şeridi */}
          <div className="grid gap-3 md:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Adım 1: İlan Ayrıştırma</span>
                <Clock className="h-3.5 w-3.5 text-indigo-500" />
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-slate-900">
                {result.timingsMs.step1JobParse} ms
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                {result.step1JobRequirements.mustHaveSkills.length} zorunlu beceri
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Mini-RAG Rubrik Enjeksiyonu</span>
                <BookOpenCheck className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <div className="mt-1 truncate text-sm font-bold text-slate-900">
                {result.retrievedRubricCriteriaCount} Kriter Yüklendi
              </div>
              <div className="mt-0.5 truncate text-[11px] text-slate-500">
                {result.retrievedRubricTitle}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Adım 2: Kanıtlı Boşluk Analizi</span>
                <Clock className="h-3.5 w-3.5 text-indigo-500" />
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-slate-900">
                {result.timingsMs.step2GapAnalysis} ms
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                {result.step2GapAnalysis.skillMatches.length} beceri denetlendi
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Adım 3: Soru Planı</span>
                <Clock className="h-3.5 w-3.5 text-indigo-500" />
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-slate-900">
                {result.timingsMs.step3QuestionPlan} ms
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                {result.step3QuestionPlan.length} kişisel mülakat sorusu
              </div>
            </div>
          </div>

          {/* Güvenlik Guardrail Uyarısı */}
          {result.step2GapAnalysis.securityFlagDetected ? (
            <div className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-rose-900">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <div className="text-sm font-bold">
                  Güvenlik Bariyeri Tetiklendi — Prompt Injection Engellendi!
                </div>
                <p className="mt-0.5 text-sm text-rose-800">
                  {result.step2GapAnalysis.securityFlagNote}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-800">
              <div className="flex items-center gap-2 font-medium">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Güvenlik Taraması Temiz: {result.step2GapAnalysis.securityFlagNote}
              </div>
              <span className="font-mono text-[11px] text-emerald-700">
                Model: {result.modelUsed}
              </span>
            </div>
          )}

          {/* Skor Özeti */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Genel İlan Uyumu
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-extrabold text-indigo-600">
                  {result.step2GapAnalysis.overallMatchScore}
                </span>
                <span className="text-sm text-slate-400">/ 100</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(0, result.step2GapAnalysis.overallMatchScore))}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                ATS & Anahtar Kelime Uyumu
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-extrabold text-emerald-600">
                  {result.step2GapAnalysis.atsCompatibilityScore}
                </span>
                <span className="text-sm text-slate-400">/ 100</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(0, result.step2GapAnalysis.atsCompatibilityScore))}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Teknik Derinlik & Kanıt Skoru
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-extrabold text-slate-900">
                  {result.step2GapAnalysis.technicalDepthScore}
                </span>
                <span className="text-sm text-slate-400">/ 100</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-slate-800 transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(0, result.step2GapAnalysis.technicalDepthScore))}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Özet + Kanıt Temelli Beceri Matrisi */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">
              Yönetici Özeti & Kanıt Temelli Yetkinlik Matrisi
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {result.step2GapAnalysis.summary}
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2.5 pr-4">Yetkinlik</th>
                    <th className="py-2.5 pr-4">Önem</th>
                    <th className="py-2.5 pr-4">Durum</th>
                    <th className="py-2.5">CV Doğrudan Kanıtı (Evidence-First)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.step2GapAnalysis.skillMatches.map((item, idx) => (
                    <tr key={`${item.skill}-${idx}`}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        {item.skill}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            item.importance === "critical"
                              ? "bg-rose-50 text-rose-700"
                              : item.importance === "important"
                                ? "bg-indigo-50 text-indigo-700"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {item.importance === "critical"
                            ? "Kritik"
                            : item.importance === "important"
                              ? "Önemli"
                              : "Artı"}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        {item.status === "matched" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Eşleşti
                          </span>
                        )}
                        {item.status === "partial" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                            <AlertCircle className="h-3.5 w-3.5" />
                            Kısmi
                          </span>
                        )}
                        {item.status === "missing" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                            <XCircle className="h-3.5 w-3.5" />
                            Eksik
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-slate-600">
                        {item.evidenceFromCv}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                  Güçlü Yönler
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                  {result.step2GapAnalysis.strengths.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-amber-800">
                  Kritik Boşluklar
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                  {result.step2GapAnalysis.criticalGaps.map((g, i) => (
                    <li key={i}>• {g}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-indigo-800">
                  CV İyileştirme Önerileri
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                  {result.step2GapAnalysis.cvImprovementTips.map((t, i) => (
                    <li key={i}>• {t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Adım 3 Çıktısı: Kişiselleştirilmiş Mülakat Soru Planı */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Adım 3 Çıktısı: Adaya Özel Teknik Mülakat Soru Planı
                </h3>
                <p className="text-xs text-slate-500">
                  Bu sorular doğrudan CV iddialarını doğrulamak ve kritik boşlukları ölçmek için zincirleme olarak üretildi.
                </p>
              </div>
              <button
                type="button"
                onClick={onProceedToInterview}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
              >
                Bu Planla Mülakata Başla
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {result.step3QuestionPlan.map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-700">
                      {q.id} • {q.topic}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        q.difficulty === "hard"
                          ? "bg-rose-100 text-rose-700"
                          : q.difficulty === "medium"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {q.difficulty}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-slate-900">
                    {q.question}
                  </p>
                  <div className="mt-2 text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">Hedef:</span>{" "}
                    {q.targetGapOrClaim}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
