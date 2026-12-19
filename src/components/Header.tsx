"use client";

import {
  FileSearch,
  FlaskConical,
  MessageSquareCode,
  Award,
  Settings2,
  Sparkles,
  Wifi,
  Cpu,
} from "lucide-react";
import { ModelConfig } from "@/lib/types";

export type ActiveTab = "cv" | "interview" | "report" | "lab";

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  config: ModelConfig;
  onOpenSettings: () => void;
  cvCompleted: boolean;
  evalCount: number;
}

export function Header({
  activeTab,
  onSelectTab,
  config,
  onOpenSettings,
  cvCompleted,
  evalCount,
}: HeaderProps) {
  const isLive =
    !config.demoMode &&
    (Boolean(config.apiKey?.trim()) || Boolean(config.serverKeyConfigured));

  const tabs: {
    id: ActiveTab;
    label: string;
    shortLabel: string;
    icon: typeof FileSearch;
    badge?: string;
  }[] = [
    {
      id: "cv",
      label: "1. CV & İlan Analizi",
      shortLabel: "1. CV Analizi",
      icon: FileSearch,
      badge: cvCompleted ? "Hazır" : undefined,
    },
    {
      id: "interview",
      label: "2. Teknik Mülakat",
      shortLabel: "2. Mülakat",
      icon: MessageSquareCode,
      badge: evalCount > 0 ? `${evalCount} puan` : undefined,
    },
    {
      id: "report",
      label: "3. Mülakat Karnesi",
      shortLabel: "3. Karne",
      icon: Award,
    },
    {
      id: "lab",
      label: "4. Prompt Lab & Testler",
      shortLabel: "4. Prompt Lab",
      icon: FlaskConical,
      badge: "v1→v3",
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-900">
                  HireSense AI
                </h1>
                <span className="hidden rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 sm:inline-block">
                  Gemini Prompt Engineering
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">
                Teknik Mülakat & CV Değerlendirme Simülatörü
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenSettings}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                isLive
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
              }`}
              title="Model ve API Anahtarı Ayarları"
            >
              {isLive ? (
                <>
                  <Wifi className="h-3.5 w-3.5" />
                  <span>Canlı: {config.model}</span>
                </>
              ) : (
                <>
                  <Cpu className="h-3.5 w-3.5" />
                  <span>Demo Modu (API Ayarla)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ayarlar</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Ana Bölümler"
          className="-mb-px flex gap-1 overflow-x-auto pb-px"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`group inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "border-indigo-600 text-indigo-700"
                    : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active
                      ? "text-indigo-600"
                      : "text-slate-400 group-hover:text-slate-600"
                  }`}
                />
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.shortLabel}</span>
                {tab.badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      active
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
