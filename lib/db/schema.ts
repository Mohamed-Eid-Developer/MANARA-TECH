import { sql } from "drizzle-orm"
import {
  boolean, check, date, index, integer, jsonb, numeric, pgTable, primaryKey, smallint, text, timestamp, uuid,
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
}, (table) => [
  check("user_profiles_interests_array_check", sql`jsonb_typeof(${table.interests}) = 'array'`),
  check("user_profiles_skills_array_check", sql`jsonb_typeof(${table.skills}) = 'array'`),
  check("user_profiles_xp_nonnegative_check", sql`${table.xp} >= 0`),
  check("user_profiles_streak_current_nonnegative_check", sql`${table.streakCurrent} >= 0`),
  check("user_profiles_streak_best_nonnegative_check", sql`${table.streakBest} >= 0`),
])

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
}, (table) => [
  primaryKey({ columns: [table.userId, table.resourceId] }),
  check("resource_progress_status_check", sql`${table.status} IN ('in_progress', 'completed')`),
  check("resource_progress_percent_check", sql`${table.percentComplete} BETWEEN 0 AND 100`),
])

export const portfolioProjects = pgTable("portfolio_projects", {
  userId: text("user_id").notNull(),
  projectId: text("project_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  technologies: jsonb("technologies").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  status: text("status").notNull().default("planned"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ columns: [table.userId, table.projectId] }),
  check("portfolio_projects_technologies_array_check", sql`jsonb_typeof(${table.technologies}) = 'array'`),
  check("portfolio_projects_status_check", sql`${table.status} IN ('planned', 'in_progress', 'completed')`),
])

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
}, (table) => [
  check("career_journeys_source_check", sql`${table.source} IN ('discovery', 'profile')`),
])

export const mentorMessages = pgTable("mentor_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
}, (table) => [
  check("mentor_messages_role_check", sql`${table.role} IN ('user', 'assistant')`),
])

export const mentorUsage = pgTable("mentor_usage", {
  userId: text("user_id").notNull(),
  usageDate: date("usage_date", { mode: "string" }).notNull().default(sql`CURRENT_DATE`),
  messageCount: integer("message_count").notNull().default(0),
}, (table) => [
  primaryKey({ columns: [table.userId, table.usageDate] }),
  check("mentor_usage_message_count_check", sql`${table.messageCount} >= 0`),
])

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

export type QualityRunStatus = "passed" | "failed" | "timed_out" | "interrupted"
export type QualityModuleResult = {
  module: string
  total: number
  passed: number
  failed: number
  pending: number
}
export type QualityRegressionResult = { total: number; passed: number; failed: number; pending: number }
export type QualityRegressionFailure = { title: string; error: string | null }

export const qualityTestRuns = pgTable("quality_test_runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  startedAt: timestamp("started_at", { withTimezone: true, mode: "date" }).notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true, mode: "date" }).notNull(),
  durationMs: integer("duration_ms").notNull(),
  status: text("status").$type<QualityRunStatus>().notNull(),
  totalTests: integer("total_tests").notNull(),
  passedTests: integer("passed_tests").notNull(),
  failedTests: integer("failed_tests").notNull(),
  pendingTests: integer("pending_tests").notNull(),
  coveragePercent: numeric("coverage_percent", { precision: 5, scale: 2, mode: "number" }),
  moduleResults: jsonb("module_results").$type<QualityModuleResult[]>().notNull().default(sql`'[]'::jsonb`),
  regressionResults: jsonb("regression_results").$type<QualityRegressionResult>().notNull().default(sql`'{}'::jsonb`),
  regressionFailures: jsonb("regression_failures").$type<QualityRegressionFailure[]>().notNull().default(sql`'[]'::jsonb`),
  commitSha: text("commit_sha"),
  branchName: text("branch_name"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
}, (table) => [
  index("quality_test_runs_finished_at_idx").on(table.finishedAt),
  check("quality_test_runs_duration_ms_check", sql`${table.durationMs} >= 0`),
  check("quality_test_runs_total_tests_check", sql`${table.totalTests} >= 0`),
  check("quality_test_runs_passed_tests_check", sql`${table.passedTests} >= 0`),
  check("quality_test_runs_failed_tests_check", sql`${table.failedTests} >= 0`),
  check("quality_test_runs_pending_tests_check", sql`${table.pendingTests} >= 0`),
  check("quality_test_runs_status_check", sql`${table.status} IN ('passed', 'failed', 'timed_out', 'interrupted')`),
])
