import "server-only"
import { randomUUID } from "node:crypto"
import { and, desc, eq, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { withTransientDatabaseRead } from "@/lib/db/reliability"
import { careerAssessmentResults, userProfiles } from "@/lib/db/schema"
import type { AssessmentBundle, CareerAssessmentResults } from "@/components/feynloop/career-assessment-types"

type SubmittedAnswer = { questionId: string; value: string }
type PersistenceMetadata = {
  workflow: "career-assessment"
  status: "in_progress" | "completed"
  requestId: string
  currentIndex: number
  answers: Record<string, string>
  assessment?: AssessmentBundle
  updatedAt: string
}
type StoredResult = Record<string, unknown> & { __manara?: PersistenceMetadata }
type AssessmentRow = {
  id: string
  role: string
  level: string
  result: Record<string, unknown>
  createdAt: Date
}

function storedResult(value: unknown): StoredResult {
  return value && typeof value === "object" && !Array.isArray(value) ? value as StoredResult : {}
}

function persistenceMetadata(value: unknown): PersistenceMetadata | null {
  const metadata = storedResult(value).__manara
  if (!metadata || metadata.workflow !== "career-assessment") return null
  if (metadata.status !== "in_progress" && metadata.status !== "completed") return null
  return metadata
}

function publicResult(value: Record<string, unknown>) {
  const { __manara: _metadata, ...result } = value
  return result as unknown as CareerAssessmentResults
}

function isCompletedAssessment(value: unknown): value is CareerAssessmentResults {
  const result = storedResult(value)
  return (result.mode === "ai" || result.mode === "prototype") && Array.isArray(result.roadmap)
}

function normalizedAnswerMap(answers: SubmittedAnswer[]) {
  return Object.fromEntries(answers.map(({ questionId, value }) => [questionId, value]))
}

export async function createCareerAssessmentDraft(input: {
  userId: string
  role: string
  level: string
  requestId: string
  assessment: AssessmentBundle
}) {
  return db.transaction(async (transaction) => {
    await transaction.insert(userProfiles).values({ userId: input.userId }).onConflictDoNothing()
    await transaction.select({ userId: userProfiles.userId }).from(userProfiles)
      .where(eq(userProfiles.userId, input.userId)).for("update").limit(1)

    const [existing] = await transaction.select({ id: careerAssessmentResults.id, result: careerAssessmentResults.result })
      .from(careerAssessmentResults)
      .where(and(
        eq(careerAssessmentResults.userId, input.userId),
        sql`${careerAssessmentResults.result}->'__manara'->>'requestId' = ${input.requestId}`,
      ))
      .for("update")
      .limit(1)

    if (existing) {
      const metadata = persistenceMetadata(existing.result)
      if (metadata?.assessment) return { id: existing.id, assessment: metadata.assessment }
    }

    const metadata: PersistenceMetadata = {
      workflow: "career-assessment",
      status: "in_progress",
      requestId: input.requestId,
      currentIndex: 0,
      answers: {},
      assessment: input.assessment,
      updatedAt: new Date().toISOString(),
    }
    const [created] = await transaction.insert(careerAssessmentResults).values({
      userId: input.userId,
      role: input.role,
      level: input.level,
      result: { __manara: metadata },
    }).returning({ id: careerAssessmentResults.id })

    if (!created) throw new Error("Assessment draft could not be created.")
    return { id: created.id, assessment: input.assessment }
  })
}

export async function updateCareerAssessmentDraft(input: {
  userId: string
  assessmentId: string
  currentIndex: number
  answers: Record<string, string>
}) {
  return db.transaction(async (transaction) => {
    const [row] = await transaction.select({ result: careerAssessmentResults.result })
      .from(careerAssessmentResults)
      .where(and(
        eq(careerAssessmentResults.id, input.assessmentId),
        eq(careerAssessmentResults.userId, input.userId),
      ))
      .for("update")
      .limit(1)
    if (!row) return { kind: "not-found" as const }

    const metadata = persistenceMetadata(row.result)
    if (!metadata?.assessment || metadata.status !== "in_progress") return { kind: "conflict" as const }
    const allowedQuestionIds = new Set(metadata.assessment.questions.map((question) => question.id))
    if (input.currentIndex >= metadata.assessment.questions.length || Object.keys(input.answers).some((id) => !allowedQuestionIds.has(id))) {
      return { kind: "invalid" as const }
    }

    await transaction.update(careerAssessmentResults).set({
      result: {
        __manara: {
          ...metadata,
          currentIndex: input.currentIndex,
          answers: input.answers,
          updatedAt: new Date().toISOString(),
        },
      },
    }).where(and(
      eq(careerAssessmentResults.id, input.assessmentId),
      eq(careerAssessmentResults.userId, input.userId),
    ))

    return { kind: "saved" as const }
  })
}

export async function saveCareerAssessmentResult(input: {
  userId: string | null
  role: string
  level: string
  result: CareerAssessmentResults
  answers: SubmittedAnswer[]
  assessment: AssessmentBundle
  assessmentId?: string
}) {
  const resultWithProgress: CareerAssessmentResults = { ...input.result, roadmapCompletedStages: [] }
  if (!input.userId) return { assessmentRecordId: null, result: resultWithProgress }

  const answers = normalizedAnswerMap(input.answers)
  if (!input.assessmentId) {
    const metadata: PersistenceMetadata = {
      workflow: "career-assessment",
      status: "completed",
      requestId: randomUUID(),
      currentIndex: input.answers.length - 1,
      answers,
      assessment: input.assessment,
      updatedAt: new Date().toISOString(),
    }
    const [saved] = await db.insert(careerAssessmentResults).values({
      userId: input.userId,
      role: input.role,
      level: input.level,
      result: { ...resultWithProgress, __manara: metadata } as unknown as Record<string, unknown>,
    }).returning({ id: careerAssessmentResults.id })
    if (!saved) throw new Error("The career assessment result was not saved.")
    return { assessmentRecordId: saved.id, result: resultWithProgress }
  }

  return db.transaction(async (transaction) => {
    const [row] = await transaction.select({ result: careerAssessmentResults.result })
      .from(careerAssessmentResults)
      .where(and(
        eq(careerAssessmentResults.id, input.assessmentId!),
        eq(careerAssessmentResults.userId, input.userId!),
      ))
      .for("update")
      .limit(1)
    if (!row) throw new Error("The saved assessment could not be found for this account.")

    const previous = storedResult(row.result)
    const metadata = persistenceMetadata(previous)
    if (!metadata) throw new Error("The saved assessment is not an active career assessment.")
    if (metadata.status === "completed") {
      return { assessmentRecordId: input.assessmentId!, result: publicResult(previous) }
    }

    const completedMetadata: PersistenceMetadata = {
      workflow: "career-assessment",
      status: "completed",
      requestId: metadata.requestId,
      currentIndex: Math.max(0, input.answers.length - 1),
      answers,
      assessment: metadata.assessment,
      updatedAt: new Date().toISOString(),
    }
    const [saved] = await transaction.update(careerAssessmentResults).set({
      role: input.role,
      level: input.level,
      result: { ...resultWithProgress, __manara: completedMetadata } as unknown as Record<string, unknown>,
    }).where(and(
      eq(careerAssessmentResults.id, input.assessmentId!),
      eq(careerAssessmentResults.userId, input.userId!),
    )).returning({ id: careerAssessmentResults.id })
    if (!saved) throw new Error("The career assessment result was not saved.")
    return { assessmentRecordId: saved.id, result: resultWithProgress }
  })
}

export async function listCareerAssessmentRecords(userId: string) {
  const rows = await withTransientDatabaseRead("career-assessment.records", () => db.select({
    id: careerAssessmentResults.id,
    role: careerAssessmentResults.role,
    level: careerAssessmentResults.level,
    result: careerAssessmentResults.result,
    createdAt: careerAssessmentResults.createdAt,
  }).from(careerAssessmentResults)
    .where(eq(careerAssessmentResults.userId, userId))
    .orderBy(desc(careerAssessmentResults.createdAt))
    .limit(40)) as AssessmentRow[]

  const draftRow = rows.find((row) => persistenceMetadata(row.result)?.status === "in_progress")
  const draftMetadata = draftRow ? persistenceMetadata(draftRow.result) : null
  const draft = draftRow && draftMetadata?.assessment ? {
    id: draftRow.id,
    role: draftRow.role,
    level: draftRow.level,
    assessment: { ...draftMetadata.assessment, assessmentRecordId: draftRow.id, persisted: true },
    answers: draftMetadata.answers,
    currentIndex: draftMetadata.currentIndex,
  } : null

  const results = rows.filter((row) => {
    const metadata = persistenceMetadata(row.result)
    return metadata?.status === "completed" || (!metadata && isCompletedAssessment(row.result))
  }).map((row) => {
    const value = storedResult(row.result)
    const metadata = persistenceMetadata(value)
    return {
      id: row.id,
      role: row.role,
      level: row.level,
      createdAt: row.createdAt,
      result: publicResult(value),
      assessment: metadata?.assessment ?? null,
      answers: metadata?.answers ?? {},
    }
  })

  return { results: results.slice(0, 20), draft }
}
