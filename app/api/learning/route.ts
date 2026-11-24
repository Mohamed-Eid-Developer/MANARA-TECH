import { and, count, eq, sql } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"
import { hasPremiumAccess } from "@/lib/billing/entitlements"
import { db } from "@/lib/db"
import { withTransientDatabaseRead } from "@/lib/db/reliability"
import {
  portfolioProjects, resourceBookmarks, resourceProgress, subscriptions,
  userAchievements, userProfiles,
} from "@/lib/db/schema"
import { CAREER_ROLES, RESOURCE_BY_ID } from "@/lib/learning/resources"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { isSameOriginRequest, logApiFailure } from "@/lib/http/api-guards"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const freeLimits = { bookmarks: 3, trackedResources: 3, portfolioProjects: 2 }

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
  z.object({ action: z.literal("challenge"), challengeId: z.literal("sort-events-created-at"), answerIndex: z.number().int().min(0).max(3) }),
])

async function loadSubscription(userId: string) {
  return withTransientDatabaseRead("learning.subscription", async () => {
    const [subscription] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1)
    return subscription
  })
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
      withTransientDatabaseRead("learning.profile", () => db.select().from(userProfiles).where(eq(userProfiles.userId, user.id)).limit(1)),
      withTransientDatabaseRead("learning.bookmarks", () => db.select({ resourceId: resourceBookmarks.resourceId }).from(resourceBookmarks).where(eq(resourceBookmarks.userId, user.id))),
      withTransientDatabaseRead("learning.progress", () => db.select().from(resourceProgress).where(eq(resourceProgress.userId, user.id))),
      withTransientDatabaseRead("learning.projects", () => db.select().from(portfolioProjects).where(eq(portfolioProjects.userId, user.id)).orderBy(sql`${portfolioProjects.updatedAt} desc`)),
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
    logApiFailure("api/learning GET", error)
    return NextResponse.json({ error: "Your learning workspace is temporarily unavailable." }, {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    })
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "This request could not be verified." }, { status: 403 })

  try {
    const user = await getAuthenticatedUser()
    if (!user) return NextResponse.json({ error: "Sign in to save your learning activity." }, { status: 401 })

    const body = await request.json().catch(() => null)
    const parsed = requestSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: "Check the submitted learning details and try again." }, { status: 400 })

    const action = parsed.data
    if (action.action === "challenge") {
      if (action.answerIndex !== 0) return NextResponse.json({ error: "That answer is not correct yet." }, { status: 400 })

      const challengeKey = `daily-practice-sort-events:${new Date().toISOString().slice(0, 10)}`
      const reward = await db.transaction(async (transaction) => {
        await transaction.insert(userProfiles).values({ userId: user.id }).onConflictDoNothing()
        const [profile] = await transaction.select().from(userProfiles)
          .where(eq(userProfiles.userId, user.id)).for("update").limit(1)
        if (!profile) throw new Error("Learner profile could not be created.")

        const [existingAchievement] = await transaction.select({ achievementKey: userAchievements.achievementKey })
          .from(userAchievements).where(and(
            eq(userAchievements.userId, user.id),
            eq(userAchievements.achievementKey, challengeKey),
          )).limit(1)
        if (existingAchievement) return { awarded: false, xp: profile?.xp ?? 0 }

        const [achievement] = await transaction.insert(userAchievements).values({
          userId: user.id,
          achievementKey: challengeKey,
        }).onConflictDoNothing().returning({ achievementKey: userAchievements.achievementKey })
        if (!achievement) return { awarded: false, xp: profile?.xp ?? 0 }

        const nextStreak = sql<number>`case
          when ${userProfiles.lastActivityDate} = current_date then ${userProfiles.streakCurrent}
          when ${userProfiles.lastActivityDate} = current_date - 1 then ${userProfiles.streakCurrent} + 1
          else 1
        end`
        const [updated] = await transaction.update(userProfiles).set({
          xp: sql`${userProfiles.xp} + 40`,
          streakCurrent: nextStreak,
          streakBest: sql`greatest(${userProfiles.streakBest}, ${nextStreak})`,
          lastActivityDate: sql`current_date`,
          updatedAt: new Date(),
        }).where(eq(userProfiles.userId, user.id)).returning({ xp: userProfiles.xp })
        return { awarded: true, xp: updated?.xp ?? (profile?.xp ?? 0) + 40 }
      })

      return NextResponse.json({ ok: true, ...reward })
    }

    const subscription = await loadSubscription(user.id)
    const isPremium = hasPremiumAccess(subscription)

    if (action.action === "save-profile") {
      const profile = await db.transaction(async (transaction) => {
        await transaction.insert(userProfiles).values({ userId: user.id }).onConflictDoNothing()
        const [existing] = await transaction.select().from(userProfiles)
          .where(eq(userProfiles.userId, user.id))
          .for("update")
          .limit(1)
        const [updated] = await transaction.update(userProfiles).set({
          careerGoal: action.careerGoal ?? existing?.careerGoal ?? "Data Engineer",
          interests: action.interests ?? existing?.interests ?? [],
          updatedAt: new Date(),
        }).where(eq(userProfiles.userId, user.id)).returning()
        return updated
      })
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
  } catch (error) {
    logApiFailure("api/learning POST", error)
    return NextResponse.json({ error: "That change could not be saved. Please try again." }, { status: 503 })
  }
}
