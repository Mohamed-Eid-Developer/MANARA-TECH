import { sql } from "drizzle-orm"
import {
  boolean, date, integer, jsonb, pgTable, primaryKey, smallint, text, timestamp, uuid,
} from "drizzle-orm/pg-core"

export const userProfiles = pgTable("user_profiles", {
  userId: text("user_id").primaryKey(),
  careerGoal: text("career_goal").notNull().default(""),
  interests: jsonb("interests").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  skills: jsonb("skills").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  xp: integer("xp").notNull().default(0),
  streakCurrent: integer("streak_current").notNull().default(0),
  streakBest: integer("streak_best").notNull().default(0),
  lastActivityDate: date("last_activity_date", { mode: "string" }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
})

export const resourceBookmarks = pgTable("resource_bookmarks", {
  userId: text("user_id").notNull(),
  resourceId: text("resource_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.resourceId] })])

export const resourceProgress = pgTable("resource_progress", {
  userId: text("user_id").notNull(),
  resourceId: text("resource_id").notNull(),
  status: text("status").notNull().default("in_progress"),
  percentComplete: smallint("percent_complete").notNull().default(0),
  lastPosition: text("last_position"),
  startedAt: timestamp("started_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true, mode: "date" }),
}, (table) => [primaryKey({ columns: [table.userId, table.resourceId] })])

export const portfolioProjects = pgTable("portfolio_projects", {
  userId: text("user_id").notNull(),
  projectId: text("project_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  technologies: jsonb("technologies").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  status: text("status").notNull().default("planned"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.projectId] })])

export const careerDiscoveryAssessments = pgTable("career_discovery_assessments", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull().unique(),
  phase: text("phase").notNull().default("personality"),
  answers: jsonb("answers").$type<{ version?: number; currentQuestion?: number; personality: number[]; practical: Record<string, number>; legacy?: Record<string, unknown> }>().notNull().default(sql`'{}'::jsonb`),
  scores: jsonb("scores").$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
  completedAt: timestamp("completed_at", { withTimezone: true, mode: "date" }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
})

export const careerAssessmentResults = pgTable("career_assessment_results", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  role: text("role").notNull(),
  level: text("level").notNull(),
  result: jsonb("result").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
})

export const careerJourneys = pgTable("career_journeys", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  role: text("role").notNull(),
  selectedAt: timestamp("selected_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  endedAt: timestamp("ended_at", { withTimezone: true, mode: "date" }),
  source: text("source").notNull().default("discovery"),
})

export const mentorMessages = pgTable("mentor_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
})

export const mentorUsage = pgTable("mentor_usage", {
  userId: text("user_id").notNull(),
  usageDate: date("usage_date", { mode: "string" }).notNull().default(sql`CURRENT_DATE`),
  messageCount: integer("message_count").notNull().default(0),
}, (table) => [primaryKey({ columns: [table.userId, table.usageDate] })])

export const userAchievements = pgTable("user_achievements", {
  userId: text("user_id").notNull(),
  achievementKey: text("achievement_key").notNull(),
  earnedAt: timestamp("earned_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.userId, table.achievementKey] })])

export const subscriptions = pgTable("subscriptions", {
  userId: text("user_id").primaryKey(),
  plan: text("plan").notNull().default("free"),
  status: text("status").notNull().default("free"),
  provider: text("provider"),
  providerReference: text("provider_reference"),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true, mode: "date" }),
  stripeCustomerId: text("stripe_customer_id"),
  stripePriceId: text("stripe_price_id"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  livemode: boolean("livemode").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
})

export const stripeWebhookEvents = pgTable("stripe_webhook_events", {
  eventId: text("event_id").primaryKey(),
  receivedAt: timestamp("received_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
})
