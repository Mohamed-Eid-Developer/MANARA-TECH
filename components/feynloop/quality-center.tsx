import Link from "next/link"
import {
  Activity, AlertTriangle, ArrowLeft, CheckCircle2, CircleDashed, Clock3,
  Code2, FileCode2, FlaskConical, GitBranch, History, Layers3, ShieldCheck,
  XCircle, type LucideIcon,
} from "lucide-react"
import type {
  QualityModuleResult, QualityRegressionFailure, QualityRegressionResult,
  QualityRunStatus,
} from "@/lib/db/schema"

type QualityRun = {
  id: string
  startedAt: Date
  finishedAt: Date
  durationMs: number
  status: QualityRunStatus
  totalTests: number
  passedTests: number
  failedTests: number
  pendingTests: number
  coveragePercent: number | null
  moduleResults: QualityModuleResult[]
  regressionResults: QualityRegressionResult
  regressionFailures: QualityRegressionFailure[]
  commitSha: string | null
  branchName: string | null
}

type QualityCenterProps = { runs: QualityRun[]; historyUnavailable?: boolean }
type TestStatus = "passed" | "failed" | "pending" | "not-run"

const featureModules: { name: string; detail: string; icon: LucideIcon }[] = [
  { name: "Authentication", detail: "Sign-up, sign-in, and session access", icon: ShieldCheck },
  { name: "User Profile", detail: "Account details and profile updates", icon: Layers3 },
  { name: "Career Discovery", detail: "Guest and signed-in assessment flow", icon: Activity },
  { name: "Career Analysis", detail: "Role and skill-gap analysis", icon: FlaskConical },
  { name: "CV Upload & Processing", detail: "CV validation and processing", icon: FileCode2 },
  { name: "Skill Assessment", detail: "Skill signals and assessment results", icon: CheckCircle2 },
  { name: "Learning Roadmap", detail: "Learning steps and saved progress", icon: GitBranch },
  { name: "Dashboard", detail: "Learner overview and navigation", icon: Layers3 },
  { name: "Gamification", detail: "Challenges, achievements, and rewards", icon: Activity },
]

const dateTime = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" })
const numberFormat = new Intl.NumberFormat("en")

function cleanFailureText(value: string) {
  return value.replace(/\u001B\[[0-?]*[ -/]*[@-~]/g, "")
}

function formatDuration(durationMs: number) {
  if (durationMs < 1000) return `${durationMs} ms`
  const seconds = durationMs / 1000
  if (seconds < 60) return `${seconds.toFixed(1)} sec`
  return `${Math.floor(seconds / 60)} min ${Math.round(seconds % 60)} sec`
}

function displayStatus(status: TestStatus | QualityRunStatus) {
  if (status === "passed") return "Passed"
  if (status === "failed") return "Failed"
  if (status === "timed_out") return "Timed out"
  if (status === "interrupted") return "Interrupted"
  if (status === "pending") return "Pending"
  return "Not run"
}

function StatusPill({ status }: { status: TestStatus | QualityRunStatus }) {
  const Icon = status === "passed" ? CheckCircle2 : status === "failed" || status === "timed_out" ? XCircle : CircleDashed
  return <span className={`quality-status quality-status-${status}`}><Icon aria-hidden="true" />{displayStatus(status)}</span>
}

function MetricCard({ label, value, note, icon: Icon, tone = "neutral" }: { label: string; value: string; note: string; icon: LucideIcon; tone?: "neutral" | "success" | "danger" | "warning" }) {
  return <article className={`quality-metric quality-metric-${tone}`}><span className="quality-metric-icon"><Icon aria-hidden="true" /></span><span className="quality-metric-label">{label}</span><strong>{value}</strong><small>{note}</small></article>
}

function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return <div className="quality-empty"><span className="quality-empty-icon"><Icon aria-hidden="true" /></span><strong>{title}</strong><p>{children}</p></div>
}

export function QualityCenter({ runs, historyUnavailable = false }: QualityCenterProps) {
  const latest = runs[0]
  const moduleResults = new Map((latest?.moduleResults ?? []).map((result) => [result.module, result]))
  const testedModuleCount = featureModules.filter(({ name }) => (moduleResults.get(name)?.total ?? 0) > 0).length
  const regressionRuns = runs.filter((run) => run.regressionResults.total > 0)
  const regressionFailures = runs.flatMap((run) => run.regressionFailures.map((failure) => ({ run, failure })))

  return (
    <main className="quality-page">
      <header className="quality-topbar">
        <Link href="/" className="quality-brand"><span className="quality-brand-mark"><Activity aria-hidden="true" /></span><span>MANARA TECH</span><span className="quality-brand-divider" /><span className="quality-brand-section">Admin workspace</span></Link>
        <Link href="/" className="quality-back-link"><ArrowLeft aria-hidden="true" />Back to platform</Link>
      </header>

      <div className="quality-content">
        <section className="quality-heading" aria-labelledby="quality-title">
          <div>
            <p className="quality-eyebrow"><span />QUALITY ENGINEERING</p>
            <h1 id="quality-title">Quality &amp; Reliability</h1>
            <p className="quality-intro">A clear view of what has actually been exercised, what passed, and where reliability still needs evidence.</p>
          </div>
          <div className="quality-suite-mark"><Code2 aria-hidden="true" /><span>PLAYWRIGHT<br />END-TO-END SUITE</span></div>
        </section>

        {historyUnavailable ? (
          <section className="quality-alert quality-alert-error" role="alert"><AlertTriangle aria-hidden="true" /><div><strong>Test history is temporarily unavailable</strong><p>The results database could not be read. Test status is not inferred or replaced with sample data.</p></div></section>
        ) : !latest ? (
          <section className="quality-alert quality-alert-neutral" role="status"><FlaskConical aria-hidden="true" /><div><strong>No test results available yet</strong><p>This center never starts a test run. Run <code>pnpm test</code> in the project environment; its Playwright reporter records the real result in Neon.</p></div></section>
        ) : (
          <section className="quality-run-banner" aria-label="Latest test run">
            <span className="quality-run-banner-icon"><Activity aria-hidden="true" /></span>
            <div><span className="quality-run-kicker">LATEST TEST EXECUTION</span><strong>{latest.status === "passed" ? "Test suite passed" : "Test suite needs attention"}</strong><small>Finished {dateTime.format(latest.finishedAt)}{latest.branchName ? ` · ${latest.branchName}` : ""}{latest.commitSha ? ` · ${latest.commitSha.slice(0, 8)}` : ""}</small></div>
            <StatusPill status={latest.status} />
          </section>
        )}

        <section className="quality-metrics" aria-label="Test overview">
          <MetricCard label="Total tests" value={latest ? numberFormat.format(latest.totalTests) : "—"} note={latest ? "In the latest run" : "Waiting for first run"} icon={FlaskConical} />
          <MetricCard label="Passed" value={latest ? numberFormat.format(latest.passedTests) : "—"} note={latest ? "Verified by Playwright" : "No result recorded"} icon={CheckCircle2} tone="success" />
          <MetricCard label="Failed" value={latest ? numberFormat.format(latest.failedTests) : "—"} note={latest ? "Latest run" : "No result recorded"} icon={XCircle} tone="danger" />
          <MetricCard label="Pending" value={latest ? numberFormat.format(latest.pendingTests) : "—"} note={latest ? "Skipped or not executed" : "No result recorded"} icon={CircleDashed} tone="warning" />
          <MetricCard label="Last execution" value={latest ? formatDuration(latest.durationMs) : "Not run yet"} note={latest ? dateTime.format(latest.finishedAt) : "No execution time available"} icon={Clock3} />
        </section>

        <section className="quality-overview-grid">
          <article className="quality-panel quality-distribution-panel">
            <div className="quality-panel-heading"><div><p className="quality-section-kicker">RUN HEALTH</p><h2>Test overview</h2></div>{latest && <StatusPill status={latest.status} />}</div>
            {latest ? (
              <div className="quality-distribution">
                <div className="quality-distribution-total"><strong>{numberFormat.format(latest.totalTests)}</strong><span>tests in latest run</span></div>
                <div className="quality-count-list">
                  <div><span><i className="quality-dot quality-dot-passed" />Passed</span><strong>{numberFormat.format(latest.passedTests)}</strong></div>
                  <div><span><i className="quality-dot quality-dot-failed" />Failed</span><strong>{numberFormat.format(latest.failedTests)}</strong></div>
                  <div><span><i className="quality-dot quality-dot-pending" />Pending</span><strong>{numberFormat.format(latest.pendingTests)}</strong></div>
                </div>
                <div className="quality-stacked-track" role="img" aria-label={`${latest.passedTests} passed, ${latest.failedTests} failed, ${latest.pendingTests} pending`}>
                  {latest.totalTests > 0 && <><span className="quality-track-passed" style={{ width: `${latest.passedTests / latest.totalTests * 100}%` }} /><span className="quality-track-failed" style={{ width: `${latest.failedTests / latest.totalTests * 100}%` }} /><span className="quality-track-pending" style={{ width: `${latest.pendingTests / latest.totalTests * 100}%` }} /></>}
                </div>
              </div>
            ) : <EmptyState icon={History} title="No execution to summarize">Test distribution will appear after the first recorded Playwright run.</EmptyState>}
          </article>

          <article className="quality-panel quality-coverage-panel">
            <div className="quality-panel-heading"><div><p className="quality-section-kicker">COVERAGE</p><h2>Test coverage</h2></div><span className="quality-subtle-icon"><Layers3 aria-hidden="true" /></span></div>
            <div className="quality-module-coverage">
              <div><span>Modules exercised</span><strong>{latest ? `${testedModuleCount} / ${featureModules.length}` : "Not run"}</strong></div>
              {latest && <div className="quality-stacked-track" role="img" aria-label={`${testedModuleCount} of ${featureModules.length} modules exercised`}><span className="quality-track-modules" style={{ width: `${testedModuleCount / featureModules.length * 100}%` }} /></div>}
              <div className="quality-code-coverage"><span>Code coverage</span><strong>{latest?.coveragePercent != null ? `${Number(latest.coveragePercent).toFixed(1)}%` : "Not reported"}</strong></div>
              <p>{latest?.coveragePercent != null ? "Coverage value supplied by the configured instrumented test runner." : "No code-coverage instrumentation is configured, so no percentage is shown."}</p>
            </div>
          </article>
        </section>

        <section className="quality-panel quality-modules-panel" aria-labelledby="quality-modules-title">
          <div className="quality-panel-heading"><div><p className="quality-section-kicker">FEATURE TESTING</p><h2 id="quality-modules-title">Platform modules</h2></div><span className="quality-heading-note">Status reflects the latest recorded run only</span></div>
          <div className="quality-module-grid">
            {featureModules.map(({ name, detail, icon: Icon }) => {
              const result = moduleResults.get(name)
              const status: TestStatus = !result || result.total === 0 ? "not-run" : result.failed > 0 ? "failed" : result.pending > 0 ? "pending" : "passed"
              return <article className="quality-module-card" key={name}><div className="quality-module-top"><span className="quality-module-icon"><Icon aria-hidden="true" /></span><StatusPill status={status} /></div><h3>{name}</h3><p>{detail}</p><div className="quality-module-footer">{result ? <><span>{result.passed} passed</span><span>{result.failed} failed</span></> : <span>No test result recorded</span>}</div></article>
            })}
          </div>
        </section>

        <section className="quality-overview-grid quality-regression-grid">
          <article className="quality-panel quality-regression-panel">
            <div className="quality-panel-heading"><div><p className="quality-section-kicker">REGRESSION TESTING</p><h2>Changes &amp; regressions</h2></div><span className="quality-subtle-icon"><ShieldCheck aria-hidden="true" /></span></div>
            {regressionRuns.length ? <div className="quality-regression-list">{regressionRuns.slice(0, 5).map((run) => <div className="quality-regression-row" key={run.id}><span className={`quality-regression-icon ${run.regressionResults.failed ? "has-failure" : ""}`}>{run.regressionResults.failed ? <AlertTriangle aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}</span><div><strong>{run.regressionResults.failed ? `${run.regressionResults.failed} regression failure${run.regressionResults.failed === 1 ? "" : "s"} detected` : "Regression checks passed"}</strong><small>{run.regressionResults.passed} passed · {run.regressionResults.pending} pending · {dateTime.format(run.finishedAt)}</small></div><StatusPill status={run.regressionResults.failed ? "failed" : run.regressionResults.pending ? "pending" : "passed"} /></div>)}</div> : <EmptyState icon={ShieldCheck} title="No regression runs recorded">Regression status appears only when tagged regression checks have actually run.</EmptyState>}
            {regressionFailures.length ? <div className="quality-failure-list"><h3>Detected failures across recorded runs</h3>{regressionFailures.slice(0, 5).map(({ run, failure }, index) => <div key={`${run.id}-${failure.title}-${index}`}><strong>{failure.title}</strong><small>{dateTime.format(run.finishedAt)}</small>{failure.error && <p>{cleanFailureText(failure.error)}</p>}</div>)}</div> : null}
          </article>

          <article className="quality-panel quality-instructions-panel">
            <div className="quality-panel-heading"><div><p className="quality-section-kicker">RUN LOCALLY OR IN CI</p><h2>How results arrive</h2></div><span className="quality-subtle-icon"><Code2 aria-hidden="true" /></span></div>
            <p className="quality-instructions-copy">The dashboard does not launch tests. From the project root, install Chromium once, then run the Playwright suite:</p>
            <pre className="quality-command"><code>pnpm exec playwright install chromium{"\n"}pnpm test</code></pre>
            <ul className="quality-instructions-list"><li>Reuses your Next.js dev server on port 3000, or starts one if needed.</li><li>The reporter stores run, module, and regression summaries in Neon.</li><li>To persist CI history, provide the runner with the project&apos;s <code>DATABASE_URL</code>.</li></ul>
            <p className="quality-instructions-footnote">Coverage remains unreported until code-coverage instrumentation is configured.</p>
          </article>
        </section>

        <section className="quality-panel quality-history-panel" aria-labelledby="quality-history-title">
          <div className="quality-panel-heading"><div><p className="quality-section-kicker">AUDIT TRAIL</p><h2 id="quality-history-title">Test history</h2></div><span className="quality-heading-note">{runs.length ? `Latest ${runs.length} recorded runs` : "No runs recorded"}</span></div>
          {runs.length ? <div className="quality-table-wrap"><table className="quality-history-table"><thead><tr><th scope="col">Date &amp; time</th><th scope="col">Passed</th><th scope="col">Failed</th><th scope="col">Pending</th><th scope="col">Duration</th><th scope="col">Branch / commit</th><th scope="col">Result</th></tr></thead><tbody>{runs.map((run) => <tr key={run.id}><td>{dateTime.format(run.finishedAt)}</td><td className="quality-table-pass">{numberFormat.format(run.passedTests)}</td><td className={run.failedTests ? "quality-table-fail" : ""}>{numberFormat.format(run.failedTests)}</td><td>{numberFormat.format(run.pendingTests)}</td><td>{formatDuration(run.durationMs)}</td><td className="quality-table-branch">{run.branchName ?? "—"}{run.commitSha ? <small>{run.commitSha.slice(0, 8)}</small> : null}</td><td><StatusPill status={run.status} /></td></tr>)}</tbody></table></div> : <EmptyState icon={History} title={historyUnavailable ? "Run history could not be loaded" : "No test runs yet"}>{historyUnavailable ? "Check the results database connection and reload this page." : "Run pnpm test to record the first real execution. Nothing is pre-filled."}</EmptyState>}
        </section>

        <footer className="quality-footer"><span><ShieldCheck aria-hidden="true" />Admin-only quality workspace</span><span>Test results are reported by the project&apos;s Playwright runner.</span></footer>
      </div>
    </main>
  )
}

export function QualityAccessDenied() {
  return <main className="quality-access-page"><section className="quality-access-card"><span><ShieldCheck aria-hidden="true" /></span><p className="quality-section-kicker">RESTRICTED AREA</p><h1>Admin access required</h1><p>This quality workspace is available only to addresses configured for the admin allowlist. Ask a project maintainer to add your exact sign-in email to <code>QUALITY_ADMIN_EMAILS</code>.</p><Link href="/">Return to the platform</Link></section></main>
}
