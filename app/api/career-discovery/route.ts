import { and, desc, eq } from "drizzle-orm"
import { z } from "zod"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { db } from "@/lib/db"
import { careerAssessmentResults } from "@/lib/db/schema"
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

function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return false

  try {
    const parsedOrigin = new URL(origin)
    const requestUrl = new URL(request.url)
    if ((parsedOrigin.protocol !== "http:" && parsedOrigin.protocol !== "https:") || parsedOrigin.username || parsedOrigin.password || parsedOrigin.origin !== origin) return false
    if (parsedOrigin.origin === requestUrl.origin) return true

    const forwardedHosts = [
      request.headers.get("host"),
      ...(request.headers.get("x-forwarded-host")?.split(",") ?? []),
    ].map((value) => value?.trim()).filter((value): value is string => Boolean(value))
    const forwardedProtocols = (request.headers.get("x-forwarded-proto")?.split(",") ?? [])
      .map((value) => value.trim().toLowerCase())
      .filter((value) => value === "http" || value === "https")

    if (forwardedHosts.some((host) => {
      try {
        const forwardedUrl = new URL(`${parsedOrigin.protocol}//${host}`)
        return !forwardedUrl.username && !forwardedUrl.password && forwardedUrl.pathname === "/" && forwardedUrl.host === parsedOrigin.host
      } catch {
        return false
      }
    }) && (forwardedProtocols.includes(parsedOrigin.protocol.slice(0, -1) as "http" | "https") || parsedOrigin.protocol === requestUrl.protocol)) {
      return true
    }

    const forwarded = request.headers.get("forwarded") ?? ""
    for (const element of forwarded.split(/,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/)) {
      try {
        const parameters = Object.fromEntries(element.split(";").map((part) => {
          const separator = part.indexOf("=")
          if (separator < 0) return ["", ""]
          const key = part.slice(0, separator).trim().toLowerCase()
          const value = part.slice(separator + 1).trim().replace(/^\"|\"$/g, "")
          return [key, value]
        }))
        const protocol = parameters.proto?.toLowerCase()
        const host = parameters.host
        if (!host || (protocol !== "http" && protocol !== "https")) continue
        const forwardedUrl = new URL(`${protocol}://${host}`)
        if (!forwardedUrl.username && !forwardedUrl.password && forwardedUrl.pathname === "/" && forwardedUrl.origin === parsedOrigin.origin) return true
      } catch {
        continue
      }
    }

    return false
  } catch {
    return false
  }
}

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
  return db.select({
    id: careerAssessmentResults.id,
    role: careerAssessmentResults.role,
    level: careerAssessmentResults.level,
    result: careerAssessmentResults.result,
    createdAt: careerAssessmentResults.createdAt,
  }).from(careerAssessmentResults)
    .where(eq(careerAssessmentResults.userId, userId))
    .orderBy(desc(careerAssessmentResults.createdAt))
    .limit(40)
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
  } catch {
    return Response.json({ error: "Assessment progress is temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } })
  }
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return Response.json({ error: "This request could not be verified." }, { status: 403 })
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

      const rows = await getUserRows(user.id)
      const drafts = rows.filter((row) => {
        const stored = asStoredAssessment(row.result)
        return stored.version === CAREER_DISCOVERY_VERSION && stored.status === "in_progress"
      })

      if (action.action === "start" && drafts[0]) return Response.json(draftFromRow(drafts[0]))

      if (action.action === "start-new") {
        await Promise.all(drafts.map((row) => db.update(careerAssessmentResults).set({
          result: { ...asStoredAssessment(row.result), status: "abandoned", abandonedAt: new Date().toISOString() },
        }).where(and(eq(careerAssessmentResults.id, row.id), eq(careerAssessmentResults.userId, user.id)))))
      }

      const initialProgress = {
        version: CAREER_DISCOVERY_VERSION,
        status: "in_progress",
        currentIndex: 0,
        answers: {},
        updatedAt: new Date().toISOString(),
      }
      const [created] = await db.insert(careerAssessmentResults).values({
        userId: user.id,
        role: CAREER_DISCOVERY_ROLE,
        level: CAREER_DISCOVERY_LEVEL,
        result: initialProgress,
      }).returning({ id: careerAssessmentResults.id })

      return Response.json({
        assessmentId: created.id,
        currentIndex: 0,
        answers: {},
        questions: getCareerDiscoveryQuestions(),
        persisted: true,
      })
    }

    if (action.action === "save-progress") {
      if (!user) return Response.json({ error: "Sign in to save assessment progress." }, { status: 401 })
      if (!validAnswers(action.answers, false)) return Response.json({ error: "One or more assessment answers are invalid." }, { status: 400 })

      const [row] = await db.select({ result: careerAssessmentResults.result })
        .from(careerAssessmentResults)
        .where(and(eq(careerAssessmentResults.id, action.assessmentId), eq(careerAssessmentResults.userId, user.id)))
        .limit(1)
      const stored = row ? asStoredAssessment(row.result) : null
      if (!stored || stored.version !== CAREER_DISCOVERY_VERSION || stored.status !== "in_progress") {
        return Response.json({ error: "This assessment can no longer be updated." }, { status: 409 })
      }

      const [updated] = await db.update(careerAssessmentResults).set({
        result: {
          ...stored,
          status: "in_progress",
          currentIndex: action.currentIndex,
          answers: action.answers,
          updatedAt: new Date().toISOString(),
        },
      }).where(and(eq(careerAssessmentResults.id, action.assessmentId), eq(careerAssessmentResults.userId, user.id)))
        .returning({ id: careerAssessmentResults.id })

      if (!updated) return Response.json({ error: "Assessment progress could not be saved." }, { status: 503 })
      return Response.json({ saved: true })
    }

    if (!validAnswers(action.answers, true)) return Response.json({ error: "Please answer all 12 questions before submitting." }, { status: 400 })
    if (action.assessmentId && !user) return Response.json({ error: "Sign in again to save this assessment." }, { status: 401 })

    const result = evaluateCareerDiscovery(action.answers)
    if (user) {
      if (action.assessmentId) {
        const [row] = await db.select({ result: careerAssessmentResults.result })
          .from(careerAssessmentResults)
          .where(and(eq(careerAssessmentResults.id, action.assessmentId), eq(careerAssessmentResults.userId, user.id)))
          .limit(1)
        const stored = row ? asStoredAssessment(row.result) : null
        if (!stored || stored.version !== CAREER_DISCOVERY_VERSION || stored.status !== "in_progress") {
          return Response.json({ error: "This assessment can no longer be submitted." }, { status: 409 })
        }

        const [updated] = await db.update(careerAssessmentResults).set({
          role: CAREER_DISCOVERY_ROLE,
          level: CAREER_DISCOVERY_LEVEL,
          result: result as unknown as Record<string, unknown>,
        }).where(and(eq(careerAssessmentResults.id, action.assessmentId), eq(careerAssessmentResults.userId, user.id)))
          .returning({ id: careerAssessmentResults.id })
        if (!updated) return Response.json({ error: "Your assessment result could not be saved." }, { status: 503 })
      } else {
        await db.insert(careerAssessmentResults).values({
          userId: user.id,
          role: CAREER_DISCOVERY_ROLE,
          level: CAREER_DISCOVERY_LEVEL,
          result: result as unknown as Record<string, unknown>,
        })
      }
    } else if (action.assessmentId) {
      return Response.json({ error: "Sign in again to save this assessment." }, { status: 401 })
    }

    return Response.json({ result, saved: Boolean(user) }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return Response.json({ error: "The assessment could not be saved. Please try again." }, { status: 503, headers: { "Cache-Control": "private, no-store" } })
  }
}
