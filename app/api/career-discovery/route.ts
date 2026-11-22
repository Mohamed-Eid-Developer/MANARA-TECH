import { and, desc, eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { db } from "@/lib/db"
import { careerAssessmentResults } from "@/lib/db/schema"
import { CAREER_ROLES } from "@/lib/learning/resources"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const DISCOVERY_ROLE = "__career_discovery__"
const challengeResultSchema = z.object({
  answers: z.tuple([z.number().int().min(0).max(3), z.number().int().min(0).max(3)]),
  enjoyment: z.number().int().min(1).max(5),
  score: z.number().int().min(0).max(100),
})
const snapshotSchema = z.object({
  answers: z.array(z.number().int().min(0).max(3)).max(5),
  recommended: z.array(z.enum(CAREER_ROLES)).max(3),
  completed: z.record(z.enum(CAREER_ROLES), challengeResultSchema),
  skipped: z.array(z.enum(CAREER_ROLES)).max(3),
  stage: z.enum(["interests", "challenges", "results"]),
})

function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try { return new URL(origin).origin === new URL(request.url).origin }
  catch { return false }
}

export async function GET() {
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ saved: null }, { headers: { "Cache-Control": "private, no-store" } })
  try {
    const [latest] = await db.select({ result: careerAssessmentResults.result })
      .from(careerAssessmentResults)
      .where(and(eq(careerAssessmentResults.userId, user.id), eq(careerAssessmentResults.role, DISCOVERY_ROLE)))
      .orderBy(desc(careerAssessmentResults.createdAt))
      .limit(1)
    const saved = latest ? snapshotSchema.safeParse(latest.result).data ?? null : null
    return NextResponse.json({ saved }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ saved: null }, { headers: { "Cache-Control": "private, no-store" } })
  }
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "This request could not be verified." }, { status: 403 })
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in to save your progress." }, { status: 401 })
  const body = await request.json().catch(() => null)
  const parsed = snapshotSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "The discovery progress could not be validated." }, { status: 400 })
  try {
    await db.insert(careerAssessmentResults).values({
      userId: user.id,
      role: DISCOVERY_ROLE,
      level: "entry",
      result: parsed.data,
    })
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "Your discovery progress could not be saved." }, { status: 503 })
  }
}
