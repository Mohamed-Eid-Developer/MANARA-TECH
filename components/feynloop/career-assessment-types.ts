export type ExperienceLevel = "intern" | "entry" | "junior"

export type QuestionType = "multiple-choice" | "scenario" | "problem-solving" | "technical"

export type AssessmentMode = "ai" | "prototype"

export type SkillStatus = "strong" | "intermediate" | "improve" | "validate"

export type SkillCategory = "possessed" | "improve" | "missing" | "advantage" | "validate"

export interface ExtractedSkill {
  name: string
  evidence: string | null
  confidence: "explicit" | "inferred"
}

export interface CareerAssessmentQuestion {
  id: string
  type: QuestionType
  skill: string
  prompt: string
  options: string[]
  cvConnection: string
}

export interface AssessmentBundle {
  mode: AssessmentMode
  extractedSkills: ExtractedSkill[]
  roleEssentials: string[]
  questions: CareerAssessmentQuestion[]
  assessmentRecordId?: string | null
  persisted?: boolean
}

export interface SkillAssessment {
  name: string
  score: number | null
  targetScore: number
  status: SkillStatus
  category: SkillCategory
  cvEvidence: string | null
  assessmentEvidence: string
  recommendation: string
}

export interface RoleSkillGuidance {
  name: string
  type: "core" | "supporting" | "differentiator"
  rationale: string
  currentScore: number | null
}

export interface LearningResource {
  label: string
  url: string
}

export interface RoadmapStage {
  title: string
  duration: string
  focus: string
  topics: string[]
  project: string
  outcome: string
  resources: LearningResource[]
}

export interface CareerAssessmentResults {
  mode: AssessmentMode
  role: string
  level: ExperienceLevel
  overallScore: number
  readiness: number
  assessedLevel: string
  summary: string
  strengths: string[]
  weaknesses: string[]
  skills: SkillAssessment[]
  roleSkillGuidance: RoleSkillGuidance[]
  toolsToExplore: string[]
  roadmap: RoadmapStage[]
  roadmapCompletedStages?: number[]
}
