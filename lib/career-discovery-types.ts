export type DiscoveryLanguage = "en" | "ar"

export type LocalizedText = Record<DiscoveryLanguage, string>

export type CareerTrackId =
  | "Data Analyst"
  | "Data Engineer"
  | "Frontend Developer"
  | "UI/UX Designer"
  | "Backend Developer"

export type DiscoveryQuestionKind = "personality" | "practical"

export interface DiscoveryTable {
  caption: LocalizedText
  columns: LocalizedText[]
  rows: LocalizedText[][]
}

export interface DiscoveryOption {
  id: string
  label: LocalizedText
}

export interface DiscoveryQuestion {
  id: string
  kind: DiscoveryQuestionKind
  prompt: LocalizedText
  options: DiscoveryOption[]
  table?: DiscoveryTable
}

export interface CareerRecommendationEvidence {
  thinking: LocalizedText
  practical: LocalizedText
  preference: LocalizedText | null
}

export interface CareerRecommendation {
  role: CareerTrackId
  title: LocalizedText
  score: number
  behavioralScore: number
  practicalScore: number
  preferenceScore: number
  practicalCorrect: boolean
  evidence: CareerRecommendationEvidence
  careerReality: LocalizedText
  learningCurve: LocalizedText
  skills: LocalizedText[]
}

export interface CareerDiscoveryResult {
  version: string
  status: "completed"
  completedAt: string
  totalQuestions: 12
  counts: { personality: 7; practical: 5 }
  scoreWeights: { practical: 50; thinking: 35; preference: 15 }
  answers: Record<string, string>
  recommendations: CareerRecommendation[]
}

export interface CareerAssessmentDraft {
  assessmentId: string
  currentIndex: number
  answers: Record<string, string>
  questions: DiscoveryQuestion[]
  persisted: true
}

export interface CareerDiscoveryState {
  authenticated: boolean
  draft: CareerAssessmentDraft | null
  latestResult: CareerDiscoveryResult | null
}
