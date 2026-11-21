import { and, desc, eq, isNull } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { db } from "@/lib/db"
import { careerJourneys, userProfiles } from "@/lib/db/schema"
import { CAREER_ROLES } from "@/lib/learning/resources"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const selectionSchema = z.object({ role: z.enum(CAREER_ROLES) })

function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch {
    return false
  }
}

export async function GET() {
  const user = await getAuthenticatedUser()
  if (!user) {
    return NextResponse.json({ authenticated: false, active: null, history: [] }, {
      headers: { "Cache-Control": "private, no-store" },
    })
  }

  try {
    const [history, profileRows] = await Promise.all([
      db.select({
        id: careerJourneys.id,
        role: careerJourneys.role,
        selectedAt: careerJourneys.selectedAt,
        endedAt: careerJourneys.endedAt,
        source: careerJourneys.source,
      }).from(careerJourneys)
        .where(eq(careerJourneys.userId, user.id))
        .orderBy(desc(careerJourneys.selectedAt))
        .limit(20),
      db.select({ careerGoal: userProfiles.careerGoal }).from(userProfiles)
        .where(eq(userProfiles.userId, user.id))
        .limit(1),
    ])
    const active = history.find((journey) => journey.endedAt === null) ?? (profileRows[0]?.careerGoal
      ? { role: profileRows[0].careerGoal }
      : null)

    return NextResponse.json({ authenticated: true, active, history }, {
      headers: { "Cache-Control": "private, no-store" },
    })
  } catch {
    return NextResponse.json({ error: "Career history is temporarily unavailable." }, { status: 503 })
  }
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "This request could not be verified." }, { status: 403 })
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in to save your career path." }, { status: 401 })

  const body = await request.json().catch(() => null)
  const parsed = selectionSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Choose a valid career path." }, { status: 400 })

  try {
    const journey = await db.transaction(async (transaction) => {
      await transaction.insert(userProfiles).values({ userId: user.id }).onConflictDoNothing()
      const [profile] = await transaction.select({ careerGoal: userProfiles.careerGoal })
        .from(userProfiles)
        .where(eq(userProfiles.userId, user.id))
        .for("update")
        .limit(1)

      const [active] = await transaction.select({ id: careerJourneys.id, role: careerJourneys.role })
        .from(careerJourneys)
        .where(and(eq(careerJourneys.userId, user.id), isNull(careerJourneys.endedAt)))
        .limit(1)

      if (active?.role === parsed.data.role) {
        await transaction.update(userProfiles).set({ careerGoal: parsed.data.role, updatedAt: new Date() }).where(eq(userProfiles.userId, user.id))
        return active
      }

      if (active) {
        await transaction.update(careerJourneys)
          .set({ endedAt: new Date() })
          .where(eq(careerJourneys.id, active.id))
      } else if (profile?.careerGoal && profile.careerGoal !== parsed.data.role && selectionSchema.shape.role.safeParse(profile.careerGoal).success) {
        await transaction.insert(careerJourneys).values({
          userId: user.id,
          role: profile.careerGoal,
          source: "profile",
          endedAt: new Date(),
        })
      }

      const [saved] = await transaction.insert(careerJourneys).values({
        userId: user.id,
        role: parsed.data.role,
        source: "discovery",
      }).returning({ id: careerJourneys.id, role: careerJourneys.role })

      await transaction.update(userProfiles).set({
        careerGoal: parsed.data.role,
        updatedAt: new Date(),
      }).where(eq(userProfiles.userId, user.id))

      return saved
    })

    return NextResponse.json({ ok: true, journey })
  } catch {
    return NextResponse.json({ error: "Your career change could not be saved. Please try again." }, { status: 503 })
  }
}
