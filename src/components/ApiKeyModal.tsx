"use client";

import { useEffect, useState } from "react";
import { KeyRound, X, CheckCircle2, Info, Sparkles } from "lucide-react";
import { ALLOWED_GEMINI_MODELS } from "@/lib/gemini";
import { ModelConfig } from "@/lib/types";

interface ApiKeyModalProps {
  open: boolean;
  config: ModelConfig;
  onClose: () => void;
  onSave: (next: ModelConfig) => void;
}

export function ApiKeyModal({
  open,
  config,
  onClose,
  onSave,
}: ApiKeyModalProps) {
  const [apiKey, setApiKey] = useState(config.apiKey || "");
  const [model, setModel] = useState(config.model);
  const [demoMode, setDemoMode] = useState(config.demoMode);

  useEffect(() => {
    if (open) {
      setApiKey(config.apiKey || "");
      setModel(config.model);
      setDemoMode(config.demoMode);
    }
  }, [open, config.apiKey, config.model, config.demoMode]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedKey = apiKey.trim();
    const hasAnyKey = Boolean(cleanedKey) || Boolean(config.serverKeyConfigured);
    onSave({
      apiKey: cleanedKey || undefined,
      model,
      demoMode: hasAnyKey ? demoMode : true,
      serverKeyConfigured: config.serverKeyConfigured,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Google Gemini API & Çalışma Modu
              </h2>
              <p className="text-xs text-slate-500">
                Canlı LLM çağrıları veya API anahtarsız Demo Simülasyon modu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-xs text-indigo-900">
            <div className="flex gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <div className="space-y-1">
                <p className="font-medium">
                  Anahtarınız yalnızca tarayıcı oturumunda tutulur ve diske kaydedilmez.
                </p>
                <p className="text-indigo-800/80">
                  Sunucu tarafında kalıcı tanımlamak için proje kökünde{" "}
                  <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">
                    .env.local
                  </code>{" "}
                  dosyasına{" "}
                  <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">
                    GEMINI_API_KEY
                  </code>{" "}
                  ekleyebilirsiniz.
                </p>
              </div>
            </div>
          </div>

          {config.serverKeyConfigured && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Sunucuda <code className="font-mono">.env.local</code> içinde
                aktif bir <strong>GEMINI_API_KEY</strong> tespit edildi. Canlı
                Gemini modu otomatik etkin!
              </span>
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="gemini-key"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Google Gemini API Key
            </label>
            <input
              id="gemini-key"
              type="password"
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                if (e.target.value.trim().length > 10) {
                  setDemoMode(false);
                }
              }}
              placeholder="AIzaSy..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
            <p className="text-[11px] text-slate-500">
              Ücretsiz API anahtarı almak için:{" "}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-indigo-600 underline hover:text-indigo-700"
              >
                Google AI Studio (aistudio.google.com/apikey)
              </a>
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Gemini Model Seçimi
            </label>
            <div className="space-y-2">
              {ALLOWED_GEMINI_MODELS.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                    model === m.id
                      ? "border-indigo-500 bg-indigo-50/40"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="gemini-model"
                    value={m.id}
                    checked={model === m.id}
                    onChange={() => setModel(m.id)}
                    className="mt-1 accent-indigo-600"
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {m.label}
                    </div>
                    <div className="text-xs text-slate-500">
                      {m.description}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Demo Simülasyon Modu
              </div>
              <div className="text-xs text-slate-500">
                API anahtarı olmadan veya kota harcamadan tüm akışları test edin.
              </div>
            </div>
            <input
              type="checkbox"
              checked={demoMode}
              onChange={(e) => setDemoMode(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              İptal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
            >
              {apiKey.trim() && !demoMode ? (
                <Sparkles className="h-4 w-4" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Ayarları Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
