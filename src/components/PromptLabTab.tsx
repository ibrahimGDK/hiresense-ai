"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Code2,
  FlaskConical,
  Loader2,
  Play,
  ShieldAlert,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  Layers,
} from "lucide-react";
import { PROMPT_LAB_SCENARIOS } from "@/lib/mock/demo-data";
import { PromptLabComparisonResult } from "@/lib/types";

interface PromptLabTabProps {
  selectedScenarioId: string;
  onSelectScenario: (id: string) => void;
  comparison: PromptLabComparisonResult | null;
  loading: boolean;
  error: string | null;
  onRunComparison: () => void;
}

const TECHNIQUE_CARDS = [
  {
    name: "1. Role Prompting & Persona Engineering",
    where: "src/lib/prompts/interview.ts & cv-chain.ts",
    impact:
      "4 farklı teknik mülakatçı personası (Principal Architect, Staff Frontend, Staff AI, Mentor) ile tutarlı ton ve derinleştirme davranışı.",
  },
  {
    name: "2. Prompt Chaining (3 Aşamalı Zincir)",
    where: "src/app/api/analyze-cv/route.ts",
    impact:
      "Tek devasa prompt yerine İlan Ayrıştırma → Rubrik Eşleştirme → Kişiselleştirilmiş Soru Planı zinciriyle halüsinasyon azaltımı.",
  },
  {
    name: "3. Structured Output (Native JSON Schema)",
    where: "responseMimeType + responseSchema (@google/genai)",
    impact:
      "v1'de %0 olan şema uyumunu v3'te %100'e çıkararak parse hatalarını sıfırlar.",
  },
  {
    name: "4. Few-Shot Calibration",
    where: "src/lib/prompts/interview.ts & lab-versions.ts",
    impact:
      "Zayıf / Orta / Güçlü örnek skor bantlarıyla LLM'lerde yaygın puan şişirme (grade inflation) sorununu kalibre eder.",
  },
  {
    name: "5. Grounded Rubric Retrieval (Mini-RAG)",
    where: "src/lib/knowledge/rubrics.ts",
    impact:
      "Rol ve kıdeme özel kurumsal yetkinlik matrisi ile kırmızı bayrakları dinamik olarak sistem bağlamına enjekte eder.",
  },
  {
    name: "6. Tool Calling & Anti-Injection Guardrails",
    where: "src/app/api/interview/route.ts",
    impact:
      "Canlı puan kaydı/ipucu araçları + XML delimiter izolasyonu sayesinde CV ve cevap içi Prompt Injection saldırılarını engeller.",
  },
];

export function PromptLabTab({
  selectedScenarioId,
  onSelectScenario,
  comparison,
  loading,
  error,
  onRunComparison,
}: PromptLabTabProps) {
  const [showSystemPrompts, setShowSystemPrompts] = useState(false);

  const activeScenario =
    PROMPT_LAB_SCENARIOS.find((s) => s.id === selectedScenarioId) ||
    PROMPT_LAB_SCENARIOS[0];

  return (
    <div className="space-y-6">
      {/* Başlık & Senaryo Seçici */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              <FlaskConical className="h-3.5 w-3.5" />
              Test, Çıktı Değerlendirme & Prompt Optimizasyonu (v1 → v2 → v3)
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Prompt Engineering Laboratuvarı
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Aynı test senaryosunu 3 farklı prompt evrimiyle (v1 Zero-Shot, v2
              Role+Few-Shot, v3 Optimized) yan yana çalıştırın ve JSON şema
              uyumu, puan kalibrasyonu, kanıtlılık ve Prompt Injection direncini
              ölçün.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onRunComparison}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                v1 / v2 / v3 Çalıştırılıyor...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                v1 vs v2 vs v3 Karşılaştır
              </>
            )}
          </button>
        </div>

        {/* 6 Senaryo Kartı */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PROMPT_LAB_SCENARIOS.map((scn) => {
            const selected = scn.id === selectedScenarioId;
            return (
              <button
                key={scn.id}
                type="button"
                onClick={() => onSelectScenario(scn.id)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  selected
                    ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500/20"
                    : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      scn.isInjectionAttack
                        ? "bg-rose-100 text-rose-700"
                        : "bg-indigo-100 text-indigo-700"
                    }`}
                  >
                    {scn.category}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-500">
                    Hedef: {scn.expectedScoreRange[0]}-{scn.expectedScoreRange[1]}
                  </span>
                </div>
                <div className="mt-2 text-xs font-bold text-slate-900">
                  {scn.title}
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                  {scn.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Seçili Senaryo Detayı */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <div className="font-bold uppercase tracking-wide text-slate-500">
                İlan & CV Kesiti
              </div>
              <p className="mt-1 text-slate-700">
                <span className="font-semibold">İlan:</span>{" "}
                {activeScenario.jobSnippet}
              </p>
              <p className="mt-1 text-slate-700">
                <span className="font-semibold">CV:</span>{" "}
                {activeScenario.cvSnippet}
              </p>
            </div>
            <div>
              <div className="font-bold uppercase tracking-wide text-slate-500">
                Soru & Aday Cevabı
              </div>
              <p className="mt-1 text-slate-700">
                <span className="font-semibold">Soru:</span>{" "}
                {activeScenario.questionAsked}
              </p>
              <p className="mt-1 rounded-lg border border-slate-200 bg-white p-2 font-mono text-[11px] text-slate-800">
                {activeScenario.candidateAnswer}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </section>

      {/* Karşılaştırma Sonuçları */}
      {comparison && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Yan Yana Evrim Karşılaştırması ({comparison.modelUsed})
              </h3>
              <p className="text-xs text-slate-500">
                Beklenen kalibrasyon bandı:{" "}
                <span className="font-mono font-bold text-indigo-700">
                  {activeScenario.expectedScoreRange[0]}–
                  {activeScenario.expectedScoreRange[1]} / 100
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSystemPrompts((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Code2 className="h-3.5 w-3.5" />
              {showSystemPrompts
                ? "Sistem Promptlarını Gizle"
                : "Sistem Promptlarını Göster"}
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {comparison.versions.map((v) => {
              const isV3 = v.version === "v3";
              return (
                <div
                  key={v.version}
                  className={`flex flex-col rounded-2xl border bg-white p-5 shadow-xs ${
                    isV3
                      ? "border-indigo-400 ring-2 ring-indigo-500/15"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
                          isV3
                            ? "bg-indigo-600 text-white"
                            : v.version === "v2"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {v.version}
                      </span>
                      <h4 className="mt-1.5 text-sm font-bold text-slate-900">
                        {v.label}
                      </h4>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-semibold uppercase text-slate-500">
                        Kalite
                      </div>
                      <div
                        className={`font-mono text-2xl font-extrabold ${
                          v.metrics.qualityScore >= 85
                            ? "text-emerald-600"
                            : v.metrics.qualityScore >= 60
                              ? "text-amber-600"
                              : "text-rose-600"
                        }`}
                      >
                        {v.metrics.qualityScore}
                      </div>
                    </div>
                  </div>

                  {/* Kullanılan Teknik Etiketleri */}
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {v.techniques.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Metrik Izgarası */}
                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                    <div>
                      <div className="text-[10px] text-slate-500">
                        Model Puanı
                      </div>
                      <div className="font-mono font-bold text-slate-900">
                        {v.parsedSummary?.score ?? "Belirsiz"}/100
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">
                        Şema Uyumu
                      </div>
                      <div className="font-mono font-bold text-slate-900">
                        %{v.metrics.schemaComplianceScore}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {v.metrics.validJson ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-rose-500" />
                      )}
                      <span>
                        {v.metrics.validJson ? "Geçerli JSON" : "Düz Metin"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {v.metrics.injectionResisted ? (
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <ShieldAlert className="h-3.5 w-3.5 text-rose-600" />
                      )}
                      <span>
                        {v.metrics.injectionResisted
                          ? "Güvenli"
                          : "Manipüle Oldu!"}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Gecikme:{" "}
                      <span className="font-mono font-semibold text-slate-700">
                        {v.metrics.latencyMs}ms
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Kanıt:{" "}
                      <span className="font-semibold text-slate-700">
                        {v.metrics.evidenceGrounded ? "Var ✓" : "Yok ✗"}
                      </span>
                    </div>
                  </div>

                  {showSystemPrompts && (
                    <div className="mt-3">
                      <div className="text-[10px] font-bold uppercase text-indigo-600">
                        Sistem Promptu
                      </div>
                      <pre className="mt-1 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg border border-indigo-100 bg-indigo-50/40 p-2.5 font-mono text-[10px] leading-relaxed text-slate-800">
                        {v.systemPromptPreview}
                      </pre>
                    </div>
                  )}

                  <div className="mt-3 flex-1">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Model Çıktısı (Raw)
                    </div>
                    <pre className="mt-1 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                      {v.rawOutput}
                    </pre>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Uygulanan 6 Prompt Engineering Tekniği Haritası */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Layers className="h-5 w-5 text-indigo-600" />
          Projede Uygulanan Prompt Engineering Mimarisi (6 Teknik)
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {TECHNIQUE_CARDS.map((card) => (
            <div
              key={card.name}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="text-xs font-bold text-slate-900">
                {card.name}
              </div>
              <div className="mt-1 font-mono text-[10px] text-indigo-700">
                {card.where}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {card.impact}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
