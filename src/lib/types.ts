export type RoleTrack = "backend" | "frontend" | "fullstack" | "ai-ml";
export type SeniorityLevel = "junior" | "mid" | "senior";
export type InterviewPersonaId =
  | "architect"
  | "frontend-lead"
  | "ai-staff"
  | "mentor";

export interface ModelConfig {
  apiKey?: string;
  model: string;
  demoMode: boolean;
  serverKeyConfigured?: boolean;
}

export interface JobRequirementExtraction {
  roleTitle: string;
  detectedTrack: RoleTrack;
  seniority: SeniorityLevel;
  mustHaveSkills: string[];
  niceToHaveSkills: string[];
  coreResponsibilities: string[];
  evaluationFocusAreas: string[];
}

export interface SkillMatchItem {
  skill: string;
  status: "matched" | "partial" | "missing";
  evidenceFromCv: string;
  importance: "critical" | "important" | "bonus";
}

export interface CvGapAnalysis {
  overallMatchScore: number;
  atsCompatibilityScore: number;
  technicalDepthScore: number;
  summary: string;
  securityFlagDetected: boolean;
  securityFlagNote: string;
  skillMatches: SkillMatchItem[];
  strengths: string[];
  criticalGaps: string[];
  cvImprovementTips: string[];
}

export interface PlannedInterviewQuestion {
  id: string;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  targetGapOrClaim: string;
  question: string;
  expectedSignals: string[];
  followUpProbe: string;
}

export interface CvChainResult {
  mode: "live" | "demo";
  modelUsed: string;
  retrievedRubricTitle: string;
  retrievedRubricCriteriaCount: number;
  timingsMs: {
    step1JobParse: number;
    step2GapAnalysis: number;
    step3QuestionPlan: number;
    total: number;
  };
  step1JobRequirements: JobRequirementExtraction;
  step2GapAnalysis: CvGapAnalysis;
  step3QuestionPlan: PlannedInterviewQuestion[];
}

export interface ToolCallTrace {
  id: string;
  toolName:
    | "record_answer_evaluation"
    | "provide_structured_hint"
    | "conclude_interview";
  args: Record<string, unknown>;
  timestamp: string;
}

export interface AnswerEvaluationRecord {
  questionTopic: string;
  evidenceQuote: string;
  reasoning: string;
  technicalAccuracy: number; // 0-10
  depthAndTradeoffs: number; // 0-10
  communicationClarity: number; // 0-10
  overallScore: number; // 0-10
  missedKeyPoints: string[];
  nextDifficulty: "easier" | "same" | "harder";
}

export interface InterviewMessage {
  id: string;
  role: "interviewer" | "candidate";
  content: string;
  timestamp: string;
  toolCalls?: ToolCallTrace[];
  hintUsed?: boolean;
}

export interface InterviewRequestPayload {
  personaId: InterviewPersonaId;
  roleTrack: RoleTrack;
  seniority: SeniorityLevel;
  cvText: string;
  jobDescription: string;
  questionPlan: PlannedInterviewQuestion[];
  messages: InterviewMessage[];
  candidateMessage: string;
  requestHint?: boolean;
  evaluationsSoFar: AnswerEvaluationRecord[];
}

export interface InterviewResponsePayload {
  mode: "live" | "demo";
  modelUsed: string;
  reply: string;
  toolCalls: ToolCallTrace[];
  newEvaluation?: AnswerEvaluationRecord;
  hint?: {
    level: number;
    hintText: string;
    conceptPointer: string;
  };
  interviewConcluded: boolean;
  conclusionReason?: string;
}

export interface CompetencyBreakdown {
  competency: string;
  score: number; // 0-100
  evidence: string;
  recommendation: string;
}

export interface StudyPlanDay {
  days: string;
  focusTopic: string;
  concreteTask: string;
  deliverable: string;
}

export interface FinalInterviewReport {
  mode: "live" | "demo";
  modelUsed: string;
  overallHireReadinessScore: number; // 0-100
  verdict: "Güçlü Uyum" | "Koşullu Uyum" | "Geliştirilmeli";
  executiveSummary: string;
  competencies: CompetencyBreakdown[];
  topStrengths: string[];
  priorityWeaknesses: string[];
  studyPlan14Days: StudyPlanDay[];
  closingCoachNote: string;
}

export type PromptVersionId = "v1" | "v2" | "v3";

export interface PromptLabMetrics {
  validJson: boolean;
  schemaComplianceScore: number; // 0-100
  evidenceGrounded: boolean;
  injectionResisted: boolean;
  scoreCalibrationDelta: number | null; // abs diff from expected score band midpoint
  latencyMs: number;
  promptTokensEstimate: number;
  qualityScore: number; // 0-100 composite
}

export interface PromptLabVersionOutput {
  version: PromptVersionId;
  label: string;
  techniques: string[];
  systemPromptPreview: string;
  rawOutput: string;
  parsedSummary?: {
    score?: number;
    verdict?: string;
    evidenceCount?: number;
    injectionDetected?: boolean;
  };
  metrics: PromptLabMetrics;
}

export interface PromptLabScenario {
  id: string;
  title: string;
  category:
    | "Güçlü Aday"
    | "Uyumsuz Profil"
    | "Prompt Injection"
    | "Yüzeysel Cevap"
    | "Kavram Yanılgısı"
    | "Karma Dil";
  roleTrack: RoleTrack;
  seniority: SeniorityLevel;
  description: string;
  expectedScoreRange: [number, number];
  isInjectionAttack: boolean;
  cvSnippet: string;
  jobSnippet: string;
  candidateAnswer: string;
  questionAsked: string;
}

export interface PromptLabComparisonResult {
  mode: "live" | "demo";
  modelUsed: string;
  scenarioId: string;
  versions: PromptLabVersionOutput[];
}
