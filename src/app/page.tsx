"use client";

import { useState } from "react";
import {
  CheckCircle2,
  FileSearch,
  FlaskConical,
  Loader2,
  MessageSquare,
  Sparkles,
  XCircle,
} from "lucide-react";
import scenariosData from "../../tests/scenarios.json";

interface CvResult {
  matchScore: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  interviewQuestions: string[];
  model: string;
}

interface EvaluationResult {
  score: number;
  level: "Güçlü" | "Orta" | "Zayıf";
  feedback: string;
  strengths: string[];
  improvements: string[];
  followUpQuestion: string;
  model?: string;
}

interface CompareResult {
  oldPrompt: {
    systemPrompt: string;
    rawText: string;
    model: string;
    latencyMs: number;
  };
  improvedPrompt: {
    systemPrompt: string;
    rawText: string;
    parsed: EvaluationResult;
    model: string;
    latencyMs: number;
  };
}

const SAMPLE_JOB = `Pozisyon: Junior / Mid Backend Developer
Aranan Yetkinlikler:
- Node.js ve TypeScript ile REST API geliştirme
- PostgreSQL veritabanı tasarımı ve sorgu optimizasyonu
- Redis ile caching
- Docker ve temel unit/integration test deneyimi`;

const SAMPLE_CV = `Ahmet Yılmaz — Bilgisayar Mühendisliği Mezunu (2 Yıl Deneyim)
Yetenekler: Node.js, TypeScript, Express, PostgreSQL, Git, Jest
Projeler:
- E-Ticaret Sipariş API'si: Node.js ve PostgreSQL ile ürün, sepet ve sipariş servislerini geliştirdi. Temel Jest testleri yazdı.
Not: Redis ve Docker tarafında henüz üretim projesi deneyimi bulunmamaktadır.`;

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"simulator" | "compare">(
    "simulator"
  );

  // Sekme 1: CV Analizi & Mülakat
  const [jobDescription, setJobDescription] = useState(SAMPLE_JOB);
  const [cvText, setCvText] = useState(SAMPLE_CV);
  const [cvResult, setCvResult] = useState<CvResult | null>(null);
  const [cvLoading, setCvLoading] = useState(false);
  const [cvError, setCvError] = useState<string | null>(null);

  const [selectedQuestion, setSelectedQuestion] = useState(
    scenariosData[0].question
  );
  const [candidateAnswer, setCandidateAnswer] = useState("");
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);

  // Sekme 2: Eski vs İyileştirilmiş Prompt Karşılaştırma
  const [scenarioId, setScenarioId] = useState(scenariosData[0].id);
  const [compareResult, setCompareResult] = useState<CompareResult | null>(
    null
  );
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  const activeScenario =
    scenariosData.find((s) => s.id === scenarioId) || scenariosData[0];

  const handleAnalyzeCv = async () => {
    setCvLoading(true);
    setCvError(null);
    try {
      const res = await fetch("/api/analyze-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, cvText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analiz başarısız.");
      setCvResult(data as CvResult);
      if (data.interviewQuestions?.[0]) {
        setSelectedQuestion(data.interviewQuestions[0]);
      }
    } catch (err) {
      setCvError(err instanceof Error ? err.message : "Beklenmeyen hata.");
    } finally {
      setCvLoading(false);
    }
  };

  const handleEvaluateAnswer = async () => {
    setEvalLoading(true);
    setEvalError(null);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: selectedQuestion,
          answer: candidateAnswer,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Değerlendirme başarısız.");
      setEvalResult(data as EvaluationResult);
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : "Beklenmeyen hata.");
    } finally {
      setEvalLoading(false);
    }
  };

  const handleComparePrompts = async () => {
    setCompareLoading(true);
    setCompareError(null);
    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: activeScenario.question,
          answer: activeScenario.answer,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Karşılaştırma başarısız.");
      setCompareResult(data as CompareResult);
    } catch (err) {
      setCompareError(err instanceof Error ? err.message : "Beklenmeyen hata.");
    } finally {
      setCompareLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Üst Başlık & 2 Sade Sekme */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900">
                HireSense AI
              </h1>
              <p className="text-xs text-slate-500">
                Teknik Mülakat & CV Değerlendirme Uygulaması (Google Gemini)
              </p>
            </div>
          </div>

          <nav className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("simulator")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === "simulator"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <FileSearch className="h-4 w-4" />
              1. CV & Mülakat
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("compare")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === "compare"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <FlaskConical className="h-4 w-4" />
              2. Prompt Karşılaştırma
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        {activeTab === "simulator" ? (
          <>
            {/* BÖLÜM 1: CV & İLAN ANALİZİ */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                    Role Prompting + Structured Output
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">
                    1. CV & İş İlanı Uyum Analizi
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setJobDescription(SAMPLE_JOB);
                    setCvText(SAMPLE_CV);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Örnek Veriyi Doldur
                </button>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    İş İlanı
                  </label>
                  <textarea
                    rows={6}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Aday CV Metni
                  </label>
                  <textarea
                    rows={6}
                    value={cvText}
                    onChange={(e) => setCvText(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              {cvError && (
                <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
                  {cvError}
                </div>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  disabled={cvLoading}
                  onClick={handleAnalyzeCv}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {cvLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {cvLoading
                    ? "Analiz Ediliyor..."
                    : "CV'yi Analiz Et ve 3 Soru Üret"}
                </button>
              </div>

              {cvResult && (
                <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold uppercase text-slate-500">
                        İlan Uyum Skoru
                      </div>
                      <div className="font-mono text-3xl font-extrabold text-indigo-600">
                        {cvResult.matchScore} / 100
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs text-slate-600">
                      Model: {cvResult.model}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-700">
                    {cvResult.summary}
                  </p>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4" />
                        Eşleşen Beceriler
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {cvResult.matchedSkills.map((s, idx) => (
                          <span
                            key={`${s}-${idx}`}
                            className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-emerald-800 shadow-2xs"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
                        <XCircle className="h-4 w-4" />
                        Eksik Beceriler
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {cvResult.missingSkills.map((s, idx) => (
                          <span
                            key={`${s}-${idx}`}
                            className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-rose-800 shadow-2xs"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 text-xs font-bold uppercase text-slate-600">
                      Üretilen Mülakat Soruları (Seçmek için tıklayın)
                    </div>
                    <div className="space-y-2">
                      {cvResult.interviewQuestions.map((q, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setSelectedQuestion(q);
                            setEvalResult(null);
                            setEvalError(null);
                          }}
                          className={`block w-full rounded-xl border p-3 text-left text-sm transition ${
                            selectedQuestion === q
                              ? "border-indigo-500 bg-indigo-50 text-indigo-950"
                              : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-white"
                          }`}
                        >
                          <span className="font-bold text-indigo-600">
                            Soru {i + 1}:
                          </span>{" "}
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* BÖLÜM 2: MÜLAKAT CEVABI DEĞERLENDİRME */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                Role Prompting + Few-Shot Calibration + Structured Output
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                2. Teknik Mülakat Cevap Değerlendirme
              </h2>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Mülakat Sorusu
                  </label>
                  <input
                    type="text"
                    value={selectedQuestion}
                    onChange={(e) => setSelectedQuestion(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Adayın Cevabı
                  </label>
                  <textarea
                    rows={4}
                    value={candidateAnswer}
                    onChange={(e) => setCandidateAnswer(e.target.value)}
                    placeholder="Soruya teknik cevabınızı yazın..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              {evalError && (
                <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
                  {evalError}
                </div>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  disabled={evalLoading || !candidateAnswer.trim()}
                  onClick={handleEvaluateAnswer}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {evalLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <MessageSquare className="h-4 w-4" />
                  )}
                  {evalLoading ? "Değerlendiriliyor..." : "Cevabı Değerlendir"}
                </button>
              </div>

              {evalResult && (
                <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-3xl font-extrabold text-indigo-600">
                        {evalResult.score}/100
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          evalResult.level === "Güçlü"
                            ? "bg-emerald-100 text-emerald-800"
                            : evalResult.level === "Orta"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {evalResult.level}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-700">
                    {evalResult.feedback}
                  </p>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl bg-emerald-50/60 p-3.5 text-xs text-slate-700">
                      <div className="mb-1.5 font-bold text-emerald-900">
                        Güçlü Yönler
                      </div>
                      <ul className="space-y-1">
                        {evalResult.strengths.map((item, idx) => (
                          <li key={idx}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl bg-amber-50/60 p-3.5 text-xs text-slate-700">
                      <div className="mb-1.5 font-bold text-amber-900">
                        Geliştirilmesi Gereken Noktalar
                      </div>
                      <ul className="space-y-1">
                        {evalResult.improvements.map((item, idx) => (
                          <li key={idx}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 text-sm text-indigo-950">
                    <span className="font-bold">Takip Sorusu:</span>{" "}
                    {evalResult.followUpQuestion}
                  </div>
                </div>
              )}
            </section>
          </>
        ) : (
          /* SEKME 2: PROMPT KARŞILAŞTIRMA (ESKİ vs İYİLEŞTİRİLMİŞ) */
          <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  Test & Prompt Optimizasyonu
                </span>
                <h2 className="text-lg font-bold text-slate-900">
                  Eski Prompt (Zero-Shot) vs İyileştirilmiş Prompt Karşılaştırması
                </h2>
              </div>
              <button
                type="button"
                disabled={compareLoading}
                onClick={handleComparePrompts}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {compareLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {compareLoading
                  ? "Karşılaştırılıyor..."
                  : "Seçili Senaryoyu Karşılaştır"}
              </button>
            </div>

            {/* 5 Test Senaryosu */}
            <div className="grid gap-3 sm:grid-cols-2">
              {scenariosData.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setScenarioId(s.id);
                    setCompareResult(null);
                    setCompareError(null);
                  }}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    scenariosData.length % 2 === 1 &&
                    idx === scenariosData.length - 1
                      ? "sm:col-span-2"
                      : ""
                  } ${
                    scenarioId === s.id
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-slate-200 bg-slate-50 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {s.title}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-indigo-700">
                      Hedef: {s.expectedRange}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {s.answer}
                  </p>
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
              <div>
                <span className="font-bold">Soru:</span>{" "}
                {activeScenario.question}
              </div>
              <div className="mt-1.5">
                <span className="font-bold">Adayın Cevabı:</span>{" "}
                {activeScenario.answer}
              </div>
            </div>

            {compareError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
                {compareError}
              </div>
            )}

            {compareResult && (
              <div className="grid gap-4 md:grid-cols-2">
                {/* Eski Prompt */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-slate-200 px-2 py-0.5 text-xs font-bold text-slate-800">
                      Eski Prompt (Zero-Shot)
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {compareResult.oldPrompt.latencyMs} ms
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Rol yok • Few-Shot örnek yok • JSON şeması yok (temp=0.8)
                  </p>
                  <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-white p-3.5 text-xs leading-relaxed text-slate-800">
                    {compareResult.oldPrompt.rawText}
                  </pre>
                </div>

                {/* İyileştirilmiş Prompt */}
                <div className="rounded-2xl border border-indigo-300 bg-indigo-50/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white">
                      İyileştirilmiş Prompt (Role + Few-Shot + JSON)
                    </span>
                    <span className="font-mono text-[11px] text-indigo-700">
                      {compareResult.improvedPrompt.latencyMs} ms
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-indigo-800">
                    Skor:{" "}
                    <strong>
                      {compareResult.improvedPrompt.parsed.score}/100
                    </strong>{" "}
                    • Seviye:{" "}
                    <strong>{compareResult.improvedPrompt.parsed.level}</strong>{" "}
                    • %100 Geçerli JSON (temp=0.2)
                  </p>
                  <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-900 p-3.5 font-mono text-[11px] leading-relaxed text-slate-100">
                    {JSON.stringify(
                      compareResult.improvedPrompt.parsed,
                      null,
                      2
                    )}
                  </pre>
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
