import nextEnv from "@next/env"
import { Pool } from "pg"

const { loadEnvConfig } = nextEnv

const modules = [
  "Authentication",
  "User Profile",
  "Career Discovery",
  "Career Analysis",
  "CV Upload & Processing",
  "Skill Assessment",
  "Learning Roadmap",
  "Dashboard",
  "Gamification",
]

function moduleForTitle(title) {
  const normalized = title.toLocaleLowerCase()
  return modules.find((name) => {
    const key = name.toLocaleLowerCase()
    return normalized.includes(key) || (key === "authentication" && normalized.includes("auth"))
  }) ?? "Uncategorized"
}

function cleanErrorMessage(message) {
  return message?.replace(/\u001B\[[0-?]*[ -/]*[@-~]/g, "").slice(0, 1200) ?? null
}

function isPassed(status) {
  return status === "passed"
}

function isFailed(status) {
  return status === "failed" || status === "timedOut"
}

export default class QualityReporter {
  constructor() {
    this.startedAt = new Date()
    this.expectedTests = 0
    this.expectedRegressionTests = 0
    this.results = new Map()
  }

  onBegin(_config, suite) {
    this.startedAt = new Date()
    const tests = suite.allTests()
    this.expectedTests = tests.length
    this.expectedRegressionTests = tests.filter((test) => test.titlePath().join(" ").toLocaleLowerCase().includes("regression")).length
  }

  onTestEnd(test, result) {
    const previous = this.results.get(test.id)
    if (!previous || result.retry >= previous.retry) {
      this.results.set(test.id, {
        title: test.titlePath().join(" "),
        status: result.status,
        retry: result.retry,
        error: cleanErrorMessage(result.error?.message),
        regression: test.titlePath().join(" ").toLocaleLowerCase().includes("regression"),
      })
    }
  }

  async onEnd(result) {
    loadEnvConfig(process.cwd(), true)
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) {
      console.error("[quality-reporter] Results were not saved: DATABASE_URL is unavailable to this test process.")
      return
    }

    const testResults = [...this.results.values()]
    const modulesSeen = new Map()
    for (const test of testResults) {
      const module = moduleForTitle(test.title)
      const summary = modulesSeen.get(module) ?? { module, total: 0, passed: 0, failed: 0, pending: 0 }
      summary.total += 1
      if (isPassed(test.status)) summary.passed += 1
      else if (isFailed(test.status)) summary.failed += 1
      else summary.pending += 1
      modulesSeen.set(module, summary)
    }

    const passed = testResults.filter((test) => isPassed(test.status)).length
    const failed = testResults.filter((test) => isFailed(test.status)).length
    const pending = Math.max(0, this.expectedTests - passed - failed)
    const regressionTests = testResults.filter((test) => test.regression)
    const regressionResults = {
      total: regressionTests.length,
      passed: regressionTests.filter((test) => isPassed(test.status)).length,
      failed: regressionTests.filter((test) => isFailed(test.status)).length,
      pending: Math.max(0, this.expectedRegressionTests - regressionTests.length),
    }
    const regressionFailures = regressionTests
      .filter((test) => isFailed(test.status))
      .map(({ title, error }) => ({ title, error }))
    const finishedAt = new Date()
    const runStatus = result.status === "timedout" ? "timed_out" : result.status

    const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 5_000 })
    try {
      await pool.query(
        `INSERT INTO public.quality_test_runs (
          started_at, finished_at, duration_ms, status, total_tests, passed_tests,
          failed_tests, pending_tests, coverage_percent, module_results,
          regression_results, regression_failures, commit_sha, branch_name
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12::jsonb, $13, $14)`,
        [
          this.startedAt,
          finishedAt,
          Math.round(result.duration ?? Math.max(0, finishedAt.getTime() - this.startedAt.getTime())),
          runStatus,
          this.expectedTests,
          passed,
          failed,
          pending,
          null,
          JSON.stringify([...modulesSeen.values()]),
          JSON.stringify(regressionResults),
          JSON.stringify(regressionFailures),
          process.env.GITHUB_SHA ?? process.env.VERCEL_GIT_COMMIT_SHA ?? null,
          process.env.GITHUB_REF_NAME ?? process.env.VERCEL_GIT_COMMIT_REF ?? null,
        ],
      )
      console.info(`[quality-reporter] Saved ${this.expectedTests} real test results to Neon.`)
    } catch (error) {
      console.error("[quality-reporter] Test results could not be saved to Neon.", error)
    } finally {
      await pool.end()
    }
  }
}
