import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { db } from "@/lib/db"
import { careerDiscoveryAssessments } from "@/lib/db/schema"
import { CAREER_SCORE_WEIGHTS, DISCOVERY_TRACKS, PERSONALITY_AFFINITY } from "@/components/feynloop/career-discovery-data"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const progressSchema = z.object({
  phase: z.enum(["personality", "practical", "summary"]),
  answers: z.object({
    personality: z.array(z.number().int().min(0).max(3)).max(5),
    practical: z.record(z.string().max(80), z.number().int().min(0).max(3)).refine((items) => Object.keys(items).length <= 20),
  }),
  completed: z.boolean().optional(),
})

function scoreAnswers(personality: number[], practical: Record<string, number>) {
  return Object.fromEntries(DISCOVERY_TRACKS.map((track, trackIndex) => {
    const personalityPoints = personality.reduce((sum, answer, questionIndex) => {
      const affinity = PERSONALITY_AFFINITY[trackIndex][questionIndex]
      return sum + (affinity === answer ? 1 : affinity === (answer + 1) % 4 ? 0.5 : 0)
    }, 0)
    const personalityScore = Math.round((personalityPoints / personality.length) * 100) || 0
    const practicalCorrect = track.questions.reduce((sum, question, questionIndex) => sum + (practical[`${track.id}:${questionIndex}`] === question.answer ? 1 : 0), 0)
    const practicalScore = Math.round((practicalCorrect / track.questions.length) * 100)
    return {
      role: track.id,
      personality: personalityScore,
      practical: practicalScore,
      compatibility: Math.round(personalityScore * CAREER_SCORE_WEIGHTS.personality + practicalScore * CAREER_SCORE_WEIGHTS.practical),
    }
  }).sort((first, second) => second.compatibility - first.compatibility).map((score) => [score.role, score]))
}

export async function GET() {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ authenticated: false, progress: null }, { headers: { "Cache-Control": "private, no-store" } })
  try {
    const [progress] = await db.select({ phase: careerDiscoveryAssessments.phase, answers: careerDiscoveryAssessments.answers, scores: careerDiscoveryAssessments.scores })
      .from(careerDiscoveryAssessments)
      .where(eq(careerDiscoveryAssessments.userId, user.id))
      .limit(1)
    return NextResponse.json({ authenticated: true, progress: progress ?? null }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "Assessment progress is temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } })
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return NextResponse.json({ error: "This request could not be verified." }, { status: 403 })
  try {
    if (new URL(origin).origin !== new URL(request.url).origin) return NextResponse.json({ error: "This request could not be verified." }, { status: 403 })
  } catch {
    return NextResponse.json({ error: "This request could not be verified." }, { status: 403 })
  }
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ ok: true, saved: false })
  const body = await request.json().catch(() => null)
  const parsed = progressSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "The assessment progress could not be validated." }, { status: 400 })

  const { phase, answers, completed } = parsed.data
  const allPracticalAnswered = DISCOVERY_TRACKS.every((track) => track.questions.every((_, index) => answers.practical[`${track.id}:${index}`] !== undefined))
  const isComplete = Boolean(completed)
  if (isComplete && (answers.personality.length !== 5 || !allPracticalAnswered || phase !== "summary")) {
    return NextResponse.json({ error: "Complete both assessment phases before generating recommendations." }, { status: 400 })
  }

  try {
    const [saved] = await db.insert(careerDiscoveryAssessments).values({
      userId: user.id,
      phase,
      answers,
      scores: isComplete ? scoreAnswers(answers.personality, answers.practical) : {},
      completedAt: isComplete ? new Date() : null,
    }).onConflictDoUpdate({
      target: careerDiscoveryAssessments.userId,
      set: {
        phase,
        answers,
        scores: isComplete ? scoreAnswers(answers.personality, answers.practical) : {},
        completedAt: isComplete ? new Date() : null,
        updatedAt: new Date(),
      },
    }).returning({ id: careerDiscoveryAssessments.id })
    return NextResponse.json({ ok: true, saved: true, id: saved.id })
  } catch {
    return NextResponse.json({ error: "Your assessment progress could not be saved." }, { status: 503 })
  }
}
