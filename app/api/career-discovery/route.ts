import { and, desc, eq } from "drizzle-orm"
import { z } from "zod"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { db } from "@/lib/db"
import { withTransientDatabaseRead } from "@/lib/db/reliability"
import { careerAssessmentResults, userProfiles } from "@/lib/db/schema"
import {
  CAREER_DISCOVERY_LEVEL,
  CAREER_DISCOVERY_ROLE,
  CAREER_DISCOVERY_VERSION,
  evaluateCareerDiscovery,
  getCareerDiscoveryQuestionIds,
  getCareerDiscoveryQuestions,
  isValidCareerDiscoveryAnswer,
} from "@/lib/career-discovery-assessment"
import type { CareerAssessmentDraft, CareerDiscoveryResult } from "@/lib/career-discovery-types"
import { isSameOriginRequest, logApiFailure } from "@/lib/http/api-guards"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const answersSchema = z.record(z.string().min(1).max(12), z.string().min(1).max(12))
const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start") }),
  z.object({ action: z.literal("start-new") }),
  z.object({
    action: z.literal("save-progress"),
    assessmentId: z.string().uuid(),
    currentIndex: z.number().int().min(0).max(11),
    answers: answersSchema,
  }),
  z.object({
    action: z.literal("submit"),
    assessmentId: z.string().uuid().nullable().optional(),
    answers: answersSchema,
  }),
])


type StoredAssessment = Record<string, unknown> & { status?: string; version?: string }

function asStoredAssessment(value: unknown): StoredAssessment {
  return value && typeof value === "object" && !Array.isArray(value) ? value as StoredAssessment : {}
}

function validAnswers(answers: Record<string, string>, requireAll: boolean) {
  const allowedIds = new Set(getCareerDiscoveryQuestionIds())
  const entries = Object.entries(answers)
  if (entries.some(([questionId, optionId]) => !allowedIds.has(questionId) || !isValidCareerDiscoveryAnswer(questionId, optionId))) return false
  return !requireAll || (entries.length === allowedIds.size && [...allowedIds].every((questionId) => questionId in answers))
}

function safeStoredAnswers(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {}
  const entries = Object.entries(value as Record<string, unknown>).filter(
    ([questionId, optionId]) => typeof optionId === "string" && isValidCareerDiscoveryAnswer(questionId, optionId),
  ) as [string, string][]
  return Object.fromEntries(entries)
}

async function getUserRows(userId: string) {
  return withTransientDatabaseRead("career-discovery.records", () => db.select({
    id: careerAssessmentResults.id,
    role: careerAssessmentResults.role,
    level: careerAssessmentResults.level,
    result: careerAssessmentResults.result,
    createdAt: careerAssessmentResults.createdAt,
  }).from(careerAssessmentResults)
    .where(eq(careerAssessmentResults.userId, userId))
    .orderBy(desc(careerAssessmentResults.createdAt))
    .limit(40))
}

function draftFromRow(row: { id: string; result: Record<string, unknown> }): CareerAssessmentDraft {
  const stored = asStoredAssessment(row.result)
  const savedIndex = typeof stored.currentIndex === "number" && Number.isInteger(stored.currentIndex)
    ? Math.max(0, Math.min(11, stored.currentIndex))
    : 0

  return {
    assessmentId: row.id,
    currentIndex: savedIndex,
    answers: safeStoredAnswers(stored.answers),
    questions: getCareerDiscoveryQuestions(),
    persisted: true,
  }
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser()
    if (!user) return Response.json({ authenticated: false, draft: null, latestResult: null }, { headers: { "Cache-Control": "private, no-store" } })

    const rows = await getUserRows(user.id)
    const draftRow = rows.find((row) => {
      const stored = asStoredAssessment(row.result)
      return stored.version === CAREER_DISCOVERY_VERSION && stored.status === "in_progress"
    })
    const resultRow = rows.find((row) => {
      const stored = asStoredAssessment(row.result)
      return stored.version === CAREER_DISCOVERY_VERSION && stored.status === "completed"
    })

    return Response.json({
      authenticated: true,
      draft: draftRow ? draftFromRow(draftRow) : null,
      latestResult: resultRow ? resultRow.result as unknown as CareerDiscoveryResult : null,
    }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    logApiFailure("api/career-discovery GET", error)
    return Response.json({ error: "Assessment progress is temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } })
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return Response.json({ error: "This request could not be verified." }, { status: 403 })
  const body = await request.json().catch(() => null)
  const parsed = actionSchema.safeParse(body)
  if (!parsed.success) return Response.json({ error: "The assessment request is invalid." }, { status: 400 })

  try {
    const user = await getAuthenticatedUser()
    const action = parsed.data

    if (action.action === "start" || action.action === "start-new") {
      if (!user) {
        return Response.json({ assessmentId: null, currentIndex: 0, answers: {}, questions: getCareerDiscoveryQuestions(), persisted: false })
      }

      const started = await db.transaction(async (transaction) => {
        await transaction.insert(userProfiles).values({ userId: user.id }).onConflictDoNothing()
        await transaction.select({ userId: userProfiles.userId }).from(userProfiles)
          .where(eq(userProfiles.userId, user.id)).for("update").limit(1)

        const rows = await transaction.select({
          id: careerAssessmentResults.id,
          role: careerAssessmentResults.role,
          level: careerAssessmentResults.level,
          result: careerAssessmentResults.result,
          createdAt: careerAssessmentResults.createdAt,
        }).from(careerAssessmentResults)
          .where(eq(careerAssessmentResults.userId, user.id))
          .orderBy(desc(careerAssessmentResults.createdAt))
          .limit(40)
        const drafts = rows.filter((row) => {
          const stored = asStoredAssessment(row.result)
          return stored.version === CAREER_DISCOVERY_VERSION && stored.status === "in_progress"
        })

        if (action.action === "start" && drafts[0]) return { kind: "existing" as const, row: drafts[0] }

        const initialProgress = {
          version: CAREER_DISCOVERY_VERSION,
          status: "in_progress",
          currentIndex: 0,
          answers: {},
          updatedAt: new Date().toISOString(),
        }
        if (action.action === "start-new") {
          for (const row of drafts) {
            await transaction.update(careerAssessmentResults).set({
              result: { ...asStoredAssessment(row.result), status: "abandoned", abandonedAt: new Date().toISOString() },
            }).where(and(eq(careerAssessmentResults.id, row.id), eq(careerAssessmentResults.userId, user.id)))
          }
        }

        const [created] = await transaction.insert(careerAssessmentResults).values({
          userId: user.id,
          role: CAREER_DISCOVERY_ROLE,
          level: CAREER_DISCOVERY_LEVEL,
          result: initialProgress,
        }).returning({ id: careerAssessmentResults.id })
        if (!created) throw new Error("Assessment draft could not be created.")
        return { kind: "created" as const, id: created.id }
      })

      if (started.kind === "existing") return Response.json(draftFromRow(started.row))
      return Response.json({
        assessmentId: started.id,
        currentIndex: 0,
        answers: {},
        questions: getCareerDiscoveryQuestions(),
        persisted: true,
      })
    }

    if (action.action === "save-progress") {
      if (!user) return Response.json({ error: "Sign in to save assessment progress." }, { status: 401 })
      if (!validAnswers(action.answers, false)) return Response.json({ error: "One or more assessment answers are invalid." }, { status: 400 })

      const saved = await db.transaction(async (transaction) => {
        const [row] = await transaction.select({ result: careerAssessmentResults.result })
          .from(careerAssessmentResults)
          .where(and(eq(careerAssessmentResults.id, action.assessmentId), eq(careerAssessmentResults.userId, user.id)))
          .for("update")
          .limit(1)
        const stored = row ? asStoredAssessment(row.result) : null
        if (!stored || stored.version !== CAREER_DISCOVERY_VERSION || stored.status !== "in_progress") return false

        const [updated] = await transaction.update(careerAssessmentResults).set({
          result: {
            ...stored,
            status: "in_progress",
            currentIndex: action.currentIndex,
            answers: action.answers,
            updatedAt: new Date().toISOString(),
          },
        }).where(and(eq(careerAssessmentResults.id, action.assessmentId), eq(careerAssessmentResults.userId, user.id)))
          .returning({ id: careerAssessmentResults.id })
        return Boolean(updated)
      })

      if (!saved) return Response.json({ error: "This assessment can no longer be updated." }, { status: 409 })
      return Response.json({ saved: true })
    }

    if (!validAnswers(action.answers, true)) return Response.json({ error: "Please answer all 12 questions before submitting." }, { status: 400 })
    if (action.assessmentId && !user) return Response.json({ error: "Sign in again to save this assessment." }, { status: 401 })
    if (user && !action.assessmentId) return Response.json({ error: "Start a saved assessment before submitting your answers." }, { status: 400 })

    const result = evaluateCareerDiscovery(action.answers)
    if (user && action.assessmentId) {
      const outcome = await db.transaction(async (transaction) => {
        const [row] = await transaction.select({ result: careerAssessmentResults.result })
          .from(careerAssessmentResults)
          .where(and(eq(careerAssessmentResults.id, action.assessmentId!), eq(careerAssessmentResults.userId, user.id)))
          .for("update")
          .limit(1)
        const stored = row ? asStoredAssessment(row.result) : null
        if (!stored || stored.version !== CAREER_DISCOVERY_VERSION) return { kind: "not-found" as const }
        if (stored.status === "completed") return { kind: "already-completed" as const, result: stored }
        if (stored.status !== "in_progress") return { kind: "conflict" as const }

        const [updated] = await transaction.update(careerAssessmentResults).set({
          role: CAREER_DISCOVERY_ROLE,
          level: CAREER_DISCOVERY_LEVEL,
          result: {
            ...result,
            version: CAREER_DISCOVERY_VERSION,
            status: "completed",
            submittedAnswers: action.answers,
          } as unknown as Record<string, unknown>,
        }).where(and(eq(careerAssessmentResults.id, action.assessmentId!), eq(careerAssessmentResults.userId, user.id)))
          .returning({ id: careerAssessmentResults.id })
        return updated ? { kind: "saved" as const } : { kind: "not-found" as const }
      })
      if (outcome.kind === "not-found") return Response.json({ error: "That assessment could not be found." }, { status: 404 })
      if (outcome.kind === "conflict") return Response.json({ error: "This assessment can no longer be submitted." }, { status: 409 })
      if (outcome.kind === "already-completed") return Response.json({ result: outcome.result, saved: true }, { headers: { "Cache-Control": "private, no-store" } })
    }

    return Response.json({ result, saved: Boolean(user) }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    logApiFailure("api/career-discovery POST", error)
    return Response.json({ error: "The assessment could not be saved. Please try again." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }

}
