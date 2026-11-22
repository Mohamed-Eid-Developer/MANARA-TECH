import { and, count, eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"
import { hasPremiumAccess } from "@/lib/billing/entitlements"
import { db } from "@/lib/db"
import {
  portfolioProjects, resourceBookmarks, resourceProgress, subscriptions,
  userAchievements, userProfiles,
} from "@/lib/db/schema"
import { CAREER_ROLES, RESOURCE_BY_ID } from "@/lib/learning/resources"
import { getAuthenticatedUser } from "@/lib/auth/server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const freeLimits = { bookmarks: 3, trackedResources: 3, portfolioProjects: 2 }

function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch {
    return false
  }
}

const requestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("save-profile"),
    careerGoal: z.enum(CAREER_ROLES).optional(),
    interests: z.array(z.string().trim().min(1).max(48)).max(8).optional(),
  }),
  z.object({ action: z.literal("bookmark"), resourceId: z.string().min(1).max(80), bookmarked: z.boolean() }),
  z.object({
    action: z.literal("progress"),
    resourceId: z.string().min(1).max(80),
    status: z.enum(["in_progress", "completed"]),
    percentComplete: z.number().int().min(0).max(100),
    lastPosition: z.string().max(120).nullable().optional(),
  }),
  z.object({
    action: z.literal("save-project"),
    projectId: z.uuid(),
    title: z.string().trim().min(2).max(120),
    description: z.string().trim().max(800),
    technologies: z.array(z.string().trim().min(1).max(32)).max(8),
    status: z.enum(["planned", "in_progress", "completed"]),
  }),
  z.object({ action: z.literal("delete-project"), projectId: z.uuid() }),
])

async function loadSubscription(userId: string) {
  const [subscription] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1)
  return subscription
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser()
    if (!user) {
      return NextResponse.json({
        authenticated: false,
        user: null,
        isPremium: false,
        profile: null,
        bookmarks: [],
        progress: [],
        projects: [],
        limits: freeLimits,
      }, { headers: { "Cache-Control": "private, no-store" } })
    }

    await Promise.all([
      db.insert(userProfiles).values({ userId: user.id }).onConflictDoNothing(),
      db.insert(subscriptions).values({ userId: user.id, plan: "free", status: "free" }).onConflictDoNothing(),
    ])

    const [profileRows, bookmarks, progress, projects, subscription] = await Promise.all([
      db.select().from(userProfiles).where(eq(userProfiles.userId, user.id)).limit(1),
      db.select({ resourceId: resourceBookmarks.resourceId }).from(resourceBookmarks).where(eq(resourceBookmarks.userId, user.id)),
      db.select().from(resourceProgress).where(eq(resourceProgress.userId, user.id)),
      db.select().from(portfolioProjects).where(eq(portfolioProjects.userId, user.id)).orderBy(sql`${portfolioProjects.updatedAt} desc`),
      loadSubscription(user.id),
    ])

    return NextResponse.json({
      authenticated: true,
      user: { name: user.name, email: user.email },
      isPremium: hasPremiumAccess(subscription),
      profile: profileRows[0] ?? { careerGoal: "Data Engineer", interests: [], skills: [], xp: 0, streakCurrent: 0, streakBest: 0 },
      bookmarks: bookmarks.map((item) => item.resourceId),
      progress,
      projects,
      limits: freeLimits,
    }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    const code = error !== null && typeof error === "object" && "code" in error ? error.code : undefined
    console.error("[api/learning] Workspace load failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
      code: typeof code === "string" ? code : "unknown",
    })
    return NextResponse.json({ error: "Your learning workspace is temporarily unavailable." }, {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    })
  }
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return NextResponse.json({ error: "This request could not be verified." }, { status: 403 })
  const user = await getAuthenticatedUser()
  if (!user) return NextResponse.json({ error: "Sign in to save your learning activity." }, { status: 401 })

  const body = await request.json().catch(() => null)
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Check the submitted learning details and try again." }, { status: 400 })

  try {
    const subscription = await loadSubscription(user.id)
    const isPremium = hasPremiumAccess(subscription)
    const action = parsed.data

    if (action.action === "save-profile") {
      const [existing] = await db.select().from(userProfiles).where(eq(userProfiles.userId, user.id)).limit(1)
      const [profile] = await db.insert(userProfiles).values({
        userId: user.id,
        careerGoal: action.careerGoal ?? existing?.careerGoal ?? "Data Engineer",
        interests: action.interests ?? existing?.interests ?? [],
      }).onConflictDoUpdate({
        target: userProfiles.userId,
        set: {
          careerGoal: action.careerGoal ?? existing?.careerGoal ?? "Data Engineer",
          interests: action.interests ?? existing?.interests ?? [],
          updatedAt: new Date(),
        },
      }).returning()
      return NextResponse.json({ ok: true, profile })
    }

    if (action.action === "bookmark") {
      const resource = RESOURCE_BY_ID.get(action.resourceId)
      if (!resource) return NextResponse.json({ error: "That learning resource could not be found." }, { status: 404 })

      if (!action.bookmarked) {
        await db.delete(resourceBookmarks).where(and(
          eq(resourceBookmarks.userId, user.id),
          eq(resourceBookmarks.resourceId, action.resourceId),
        ))
        return NextResponse.json({ ok: true })
      }
      if (resource.premium && !isPremium) return NextResponse.json({ error: "This resource is included with Premium." }, { status: 403 })

      const atLimit = await db.transaction(async (transaction) => {
        await transaction.insert(userProfiles).values({ userId: user.id }).onConflictDoNothing()
        await transaction.select({ userId: userProfiles.userId }).from(userProfiles).where(eq(userProfiles.userId, user.id)).for("update")
        const [existing] = await transaction.select({ resourceId: resourceBookmarks.resourceId }).from(resourceBookmarks).where(and(
          eq(resourceBookmarks.userId, user.id),
          eq(resourceBookmarks.resourceId, action.resourceId),
        )).limit(1)
        if (!existing && !isPremium) {
          const [result] = await transaction.select({ total: count() }).from(resourceBookmarks).where(eq(resourceBookmarks.userId, user.id))
          if ((result?.total ?? 0) >= freeLimits.bookmarks) return true
        }
        await transaction.insert(resourceBookmarks).values({ userId: user.id, resourceId: action.resourceId }).onConflictDoNothing()
        return false
      })
      if (atLimit) return NextResponse.json({ error: "The Free plan saves up to 3 resources. Premium unlocks unlimited bookmarks." }, { status: 403 })
      return NextResponse.json({ ok: true })
    }

    if (action.action === "progress") {
      const resource = RESOURCE_BY_ID.get(action.resourceId)
      if (!resource) return NextResponse.json({ error: "That learning resource could not be found." }, { status: 404 })
      if (resource.premium && !isPremium) return NextResponse.json({ error: "This resource is included with Premium." }, { status: 403 })

      const result = await db.transaction(async (transaction) => {
        await transaction.insert(userProfiles).values({ userId: user.id }).onConflictDoNothing()
        await transaction.select({ userId: userProfiles.userId }).from(userProfiles).where(eq(userProfiles.userId, user.id)).for("update")
        const [existing] = await transaction.select().from(resourceProgress).where(and(
          eq(resourceProgress.userId, user.id),
          eq(resourceProgress.resourceId, action.resourceId),
        )).limit(1)
        if (!existing && !isPremium) {
          const [countResult] = await transaction.select({ total: count() }).from(resourceProgress).where(eq(resourceProgress.userId, user.id))
          if ((countResult?.total ?? 0) >= freeLimits.trackedResources) return { atLimit: true as const }
        }

        const isCompleting = action.status === "completed" && existing?.status !== "completed"
        const status = existing?.status === "completed" ? "completed" : action.status
        const [saved] = await transaction.insert(resourceProgress).values({
          userId: user.id,
          resourceId: action.resourceId,
          status,
          percentComplete: status === "completed" ? 100 : action.percentComplete,
          lastPosition: action.lastPosition ?? existing?.lastPosition ?? null,
          completedAt: status === "completed" ? existing?.completedAt ?? new Date() : null,
        }).onConflictDoUpdate({
          target: [resourceProgress.userId, resourceProgress.resourceId],
          set: {
            status,
            percentComplete: status === "completed" ? 100 : action.percentComplete,
            lastPosition: action.lastPosition ?? existing?.lastPosition ?? null,
            completedAt: status === "completed" ? existing?.completedAt ?? new Date() : null,
            updatedAt: new Date(),
          },
        }).returning()

        if (isCompleting) {
          const nextStreak = sql<number>`case
            when ${userProfiles.lastActivityDate} = current_date then ${userProfiles.streakCurrent}
            when ${userProfiles.lastActivityDate} = current_date - 1 then ${userProfiles.streakCurrent} + 1
            else 1
          end`
          await transaction.update(userProfiles).set({
            xp: sql`${userProfiles.xp} + 10`,
            streakCurrent: nextStreak,
            streakBest: sql`greatest(${userProfiles.streakBest}, ${nextStreak})`,
            lastActivityDate: sql`current_date`,
            updatedAt: new Date(),
          }).where(eq(userProfiles.userId, user.id))
          await transaction.insert(userAchievements).values({ userId: user.id, achievementKey: "first-resource-completed" }).onConflictDoNothing()
        }
        return { atLimit: false as const, progress: saved, xpAwarded: isCompleting ? 10 : 0 }
      })
      if (result.atLimit) return NextResponse.json({ error: "The Free plan tracks 3 learning resources. Premium unlocks full progress tracking." }, { status: 403 })
      return NextResponse.json({ ok: true, progress: result.progress, xpAwarded: result.xpAwarded })
    }

    if (action.action === "save-project") {
      const result = await db.transaction(async (transaction) => {
        await transaction.insert(userProfiles).values({ userId: user.id }).onConflictDoNothing()
        await transaction.select({ userId: userProfiles.userId }).from(userProfiles).where(eq(userProfiles.userId, user.id)).for("update")
        const [existing] = await transaction.select({ projectId: portfolioProjects.projectId }).from(portfolioProjects).where(and(
          eq(portfolioProjects.userId, user.id),
          eq(portfolioProjects.projectId, action.projectId),
        )).limit(1)
        if (!existing && !isPremium) {
          const [countResult] = await transaction.select({ total: count() }).from(portfolioProjects).where(eq(portfolioProjects.userId, user.id))
          if ((countResult?.total ?? 0) >= freeLimits.portfolioProjects) return { atLimit: true as const }
        }
        const [project] = await transaction.insert(portfolioProjects).values({
          userId: user.id,
          projectId: action.projectId,
          title: action.title,
          description: action.description,
          technologies: action.technologies,
          status: action.status,
        }).onConflictDoUpdate({
          target: [portfolioProjects.userId, portfolioProjects.projectId],
          set: {
            title: action.title,
            description: action.description,
            technologies: action.technologies,
            status: action.status,
            updatedAt: new Date(),
          },
        }).returning()
        return { atLimit: false as const, project }
      })
      if (result.atLimit) return NextResponse.json({ error: "The Free plan includes 2 portfolio projects. Premium unlocks unlimited projects." }, { status: 403 })
      return NextResponse.json({ ok: true, project: result.project })
    }

    await db.delete(portfolioProjects).where(and(
      eq(portfolioProjects.userId, user.id),
      eq(portfolioProjects.projectId, action.projectId),
    ))
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "That change could not be saved. Please try again." }, { status: 503 })
  }
}
