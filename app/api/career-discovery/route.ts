import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { db } from "@/lib/db"
import { careerDiscoveryAssessments } from "@/lib/db/schema"
import { DISCOVERY_TRACKS, PERSONALITY_QUESTIONS, scoreAssessment } from "@/components/feynloop/career-discovery-data"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const progressSchema = z.object({
  phase: z.enum(["assessment", "summary"]),
  answers: z.object({
    version: z.literal(2),
    currentQuestion: z.number().int().min(0).max(11),
    personality: z.array(z.number().int().min(0).max(3)).max(7),
    practical: z.record(z.string().max(80), z.number().int().min(0).max(3)).refine((items) => {
      const validRoles = new Set<string>(DISCOVERY_TRACKS.map((track) => track.id))
      const keys = Object.keys(items)
      return keys.length <= DISCOVERY_TRACKS.length && keys.every((key) => validRoles.has(key))
    }),
  }),
  completed: z.boolean().optional(),
})

const privateHeaders = { "Cache-Control": "private, no-store" }

function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch {
    return false
  }
}

function isCompleteAssessment(personality: number[], practical: Record<string, number>) {
  return personality.length === PERSONALITY_QUESTIONS.length &&
    DISCOVERY_TRACKS.every((track) => Number.isInteger(practical[track.id]))
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser()
    if (!user) return NextResponse.json({ authenticated: false, progress: null }, { headers: privateHeaders })
    const [progress] = await db.select({
      phase: careerDiscoveryAssessments.phase,
      answers: careerDiscoveryAssessments.answers,
      scores: careerDiscoveryAssessments.scores,
      completedAt: careerDiscoveryAssessments.completedAt,
    }).from(careerDiscoveryAssessments)
      .where(eq(careerDiscoveryAssessments.userId, user.id))
      .limit(1)
    return NextResponse.json({ authenticated: true, progress: progress ?? null }, { headers: privateHeaders })
  } catch (error) {
    console.error("[api/career-discovery] Progress retrieval failed", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json({ error: "Assessment progress is temporarily unavailable." }, { status: 503, headers: privateHeaders })
  }
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "This request could not be verified." }, { status: 403, headers: privateHeaders })

  let user: Awaited<ReturnType<typeof getAuthenticatedUser>>
  try {
    user = await getAuthenticatedUser()
  } catch (error) {
    console.error("[api/career-discovery] Session lookup failed", error instanceof Error ? error.message : "Unknown error")
    return NextResponse.json({ error: "Your session could not be verified. Please sign in again." }, { status: 503, headers: privateHeaders })
  }
  if (!user) return NextResponse.json({ ok: true, saved: false, authenticated: false }, { headers: privateHeaders })

  const body = await request.json().catch(() => null)
  const parsed = progressSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "The assessment progress could not be validated." }, { status: 400, headers: privateHeaders })

  const { phase, answers, completed } = parsed.data
  const isComplete = Boolean(completed)
  if (isComplete && (phase !== "summary" || !isCompleteAssessment(answers.personality, answers.practical))) {
    return NextResponse.json({ error: "Complete all 12 assessment questions before generating recommendations." }, { status: 400, headers: privateHeaders })
  }
  if (phase === "summary" && !isComplete) {
    return NextResponse.json({ error: "The assessment is not complete yet." }, { status: 400, headers: privateHeaders })
  }

  const scores: Record<string, unknown> = isComplete
    ? Object.fromEntries(scoreAssessment(answers.personality, answers.practical).map((score) => [score.role, score]))
    : {}

  try {
    const [previous] = await db.select().from(careerDiscoveryAssessments)
      .where(eq(careerDiscoveryAssessments.userId, user.id))
      .limit(1)
    const previousAnswers = previous?.answers
    const existingLegacy = previousAnswers?.legacy
    const legacy = previous && previousAnswers?.version !== 2
      ? { phase: previous.phase, answers: previous.answers, scores: previous.scores, completedAt: previous.completedAt }
      : existingLegacy
    const storedAnswers = legacy ? { ...answers, legacy } : answers
    const [saved] = await db.insert(careerDiscoveryAssessments).values({
      userId: user.id,
      phase,
      answers: storedAnswers,
      scores,
      completedAt: isComplete ? new Date() : null,
    }).onConflictDoUpdate({
      target: careerDiscoveryAssessments.userId,
      set: {
        phase,
        answers: storedAnswers,
        scores,
        completedAt: isComplete ? new Date() : null,
        updatedAt: new Date(),
      },
    }).returning({ id: careerDiscoveryAssessments.id })
    return NextResponse.json({ ok: true, saved: true, authenticated: true, id: saved.id }, { headers: privateHeaders })
  } catch (error) {
    const code = error !== null && typeof error === "object" && "code" in error ? error.code : undefined
    console.error("[api/career-discovery] Progress save failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
      code: typeof code === "string" ? code : "unknown",
    })
    return NextResponse.json({ error: "Your assessment progress could not be saved." }, { status: 503, headers: privateHeaders })
  }
}
