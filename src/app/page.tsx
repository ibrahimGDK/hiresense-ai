"use client";

import { useEffect, useState } from "react";
import { Header, ActiveTab } from "@/components/Header";
import { ApiKeyModal } from "@/components/ApiKeyModal";
import { CvAnalyzerTab } from "@/components/CvAnalyzerTab";
import { InterviewSimulatorTab } from "@/components/InterviewSimulatorTab";
import { FinalReportTab } from "@/components/FinalReportTab";
import { PromptLabTab } from "@/components/PromptLabTab";
import {
  PROMPT_LAB_SCENARIOS,
  SAMPLE_CV_PRESETS,
} from "@/lib/mock/demo-data";
import {
  AnswerEvaluationRecord,
  CvChainResult,
  FinalInterviewReport,
  InterviewMessage,
  InterviewPersonaId,
  InterviewResponsePayload,
  ModelConfig,
  PromptLabComparisonResult,
  RoleTrack,
  SeniorityLevel,
} from "@/lib/types";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("cv");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [config, setConfig] = useState<ModelConfig>({
    model: "gemini-3.5-flash-lite",
    demoMode: false,
    serverKeyConfigured: false,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/status")
      .then((r) => r.json())
      .then((data: { hasServerApiKey?: boolean; defaultModel?: string }) => {
        if (!active) return;
        const hasKey = Boolean(data.hasServerApiKey);
        setConfig((prev) => ({
          ...prev,
          model: data.defaultModel || prev.model,
          serverKeyConfigured: hasKey,
          demoMode: hasKey ? false : !prev.apiKey,
        }));
      })
      .catch(() => {
        // ignore status probe error
      });
    return () => {
      active = false;
    };
  }, []);

  // Aşama 1: CV Analizi State
  const defaultPreset = SAMPLE_CV_PRESETS[0];
  const [roleTrack, setRoleTrack] = useState<RoleTrack>(defaultPreset.track);
  const [seniority, setSeniority] = useState<SeniorityLevel>(
    defaultPreset.seniority
  );
  const [jobDescription, setJobDescription] = useState(
    defaultPreset.jobDescription
  );
  const [cvText, setCvText] = useState(defaultPreset.cvText);
  const [cvResult, setCvResult] = useState<CvChainResult | null>(null);
  const [cvLoading, setCvLoading] = useState(false);
  const [cvError, setCvError] = useState<string | null>(null);

  // Aşama 2: Mülakat State
  const [personaId, setPersonaId] = useState<InterviewPersonaId>("architect");
  const [messages, setMessages] = useState<InterviewMessage[]>([]);
  const [evaluations, setEvaluations] = useState<AnswerEvaluationRecord[]>([]);
  const [activeHint, setActiveHint] = useState<{
    level: number;
    conceptPointer: string;
    hintText: string;
  } | null>(null);
  const [interviewConcluded, setInterviewConcluded] = useState(false);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewError, setInterviewError] = useState<string | null>(null);

  // Aşama 3: Final Karne State
  const [report, setReport] = useState<FinalInterviewReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Aşama 4: Prompt Lab State
  const [selectedScenarioId, setSelectedScenarioId] = useState(
    PROMPT_LAB_SCENARIOS[0].id
  );
  const [labComparison, setLabComparison] =
    useState<PromptLabComparisonResult | null>(null);
  const [labLoading, setLabLoading] = useState(false);
  const [labError, setLabError] = useState<string | null>(null);

  const buildHeaders = (): Record<string, string> => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-gemini-model": config.model,
      "x-demo-mode": config.demoMode ? "true" : "false",
    };
    if (config.apiKey?.trim()) {
      headers["x-gemini-api-key"] = config.apiKey.trim();
    }
    return headers;
  };

  const handleRunCvAnalysis = async () => {
    setCvLoading(true);
    setCvError(null);
    try {
      const resp = await fetch("/api/analyze-cv", {
        method: "POST",
        headers: buildHeaders(),
        body: JSON.stringify({
          cvText,
          jobDescription,
          roleTrack,
          seniority,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Analiz başarısız oldu.");
      }
      setCvResult(data as CvChainResult);
    } catch (err) {
      setCvError(
        err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu."
      );
    } finally {
      setCvLoading(false);
    }
  };

  const callInterviewApi = async (
    candidateMessage: string,
    requestHint = false,
    overrideHistory?: InterviewMessage[]
  ) => {
    setInterviewLoading(true);
    setInterviewError(null);

    const history = overrideHistory ?? messages;

    const updatedHistory: InterviewMessage[] =
      candidateMessage && !requestHint
        ? [
            ...history,
            {
              id: `msg-c-${Date.now()}`,
              role: "candidate",
              content: candidateMessage,
              timestamp: new Date().toISOString(),
            },
          ]
        : history;

    if (candidateMessage && !requestHint) {
      setMessages(updatedHistory);
    }

    try {
      const resp = await fetch("/api/interview", {
        method: "POST",
        headers: buildHeaders(),
        body: JSON.stringify({
          personaId,
          roleTrack,
          seniority,
          cvText,
          jobDescription,
          questionPlan: cvResult?.step3QuestionPlan || [],
          messages: history,
          candidateMessage,
          requestHint,
          evaluationsSoFar: evaluations,
        }),
      });
      const data = (await resp.json()) as InterviewResponsePayload & {
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || "Mülakat yanıtı alınamadı.");
      }

      const interviewerMsg: InterviewMessage = {
        id: `msg-i-${Date.now()}`,
        role: "interviewer",
        content: data.reply,
        timestamp: new Date().toISOString(),
        toolCalls: data.toolCalls,
        hintUsed: Boolean(data.hint),
      };

      setMessages([...updatedHistory, interviewerMsg]);

      if (data.newEvaluation) {
        setEvaluations((prev) => [...prev, data.newEvaluation!]);
      }
      if (data.hint) {
        setActiveHint(data.hint);
      } else {
        setActiveHint(null);
      }
      if (data.interviewConcluded) {
        setInterviewConcluded(true);
      }
    } catch (err) {
      setInterviewError(
        err instanceof Error ? err.message : "Mülakat sırasında hata oluştu."
      );
    } finally {
      setInterviewLoading(false);
    }
  };

  const handleStartInterview = () => {
    setMessages([]);
    setEvaluations([]);
    setActiveHint(null);
    setInterviewConcluded(false);
    void callInterviewApi("Mülakatı başlat", false, []);
  };

  const handleResetInterview = () => {
    setMessages([]);
    setEvaluations([]);
    setActiveHint(null);
    setInterviewConcluded(false);
    setInterviewError(null);
  };

  const handleGenerateReport = async () => {
    setReportLoading(true);
    setReportError(null);
    try {
      const resp = await fetch("/api/report", {
        method: "POST",
        headers: buildHeaders(),
        body: JSON.stringify({
          cvAnalysis: cvResult,
          messages,
          evaluations,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Karne üretilemedi.");
      }
      setReport(data as FinalInterviewReport);
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : "Karne üretilirken hata oluştu."
      );
    } finally {
      setReportLoading(false);
    }
  };

  const handleRunLabComparison = async () => {
    setLabLoading(true);
    setLabError(null);
    try {
      const resp = await fetch("/api/prompt-lab", {
        method: "POST",
        headers: buildHeaders(),
        body: JSON.stringify({
          scenarioId: selectedScenarioId,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Prompt Lab çalıştırılamadı.");
      }
      setLabComparison(data as PromptLabComparisonResult);
    } catch (err) {
      setLabError(
        err instanceof Error ? err.message : "Prompt Lab hatası oluştu."
      );
    } finally {
      setLabLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        config={config}
        onOpenSettings={() => setSettingsOpen(true)}
        cvCompleted={Boolean(cvResult)}
        evalCount={evaluations.length}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === "cv" && (
          <CvAnalyzerTab
            cvText={cvText}
            jobDescription={jobDescription}
            roleTrack={roleTrack}
            seniority={seniority}
            result={cvResult}
            loading={cvLoading}
            error={cvError}
            onChangeCv={setCvText}
            onChangeJob={setJobDescription}
            onChangeTrack={setRoleTrack}
            onChangeSeniority={setSeniority}
            onRunAnalysis={handleRunCvAnalysis}
            onProceedToInterview={() => setActiveTab("interview")}
          />
        )}

        {activeTab === "interview" && (
          <InterviewSimulatorTab
            personaId={personaId}
            onChangePersona={setPersonaId}
            questionPlan={cvResult?.step3QuestionPlan || []}
            messages={messages}
            evaluations={evaluations}
            activeHint={activeHint}
            interviewConcluded={interviewConcluded}
            loading={interviewLoading}
            error={interviewError}
            onStartInterview={handleStartInterview}
            onSendMessage={(text, hint) => void callInterviewApi(text, hint)}
            onResetInterview={handleResetInterview}
            onGoToReport={() => {
              setActiveTab("report");
              void handleGenerateReport();
            }}
          />
        )}

        {activeTab === "report" && (
          <FinalReportTab
            report={report}
            loading={reportLoading}
            error={reportError}
            evalCount={evaluations.length}
            hasCvAnalysis={Boolean(cvResult)}
            onGenerateReport={handleGenerateReport}
          />
        )}

        {activeTab === "lab" && (
          <PromptLabTab
            selectedScenarioId={selectedScenarioId}
            onSelectScenario={setSelectedScenarioId}
            comparison={labComparison}
            loading={labLoading}
            error={labError}
            onRunComparison={handleRunLabComparison}
          />
        )}
      </main>

      <footer className="mt-10 border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        HireSense AI — LLM & Prompt Engineering Dönem Projesi • Google Gemini
        API • Prompt Chaining, Role Prompting, Few-Shot, Mini-RAG Rubrik,
        Structured Output & Tool Calling
      </footer>

      <ApiKeyModal
        open={settingsOpen}
        config={config}
        onClose={() => setSettingsOpen(false)}
        onSave={setConfig}
      />
    </div>
  );
}
