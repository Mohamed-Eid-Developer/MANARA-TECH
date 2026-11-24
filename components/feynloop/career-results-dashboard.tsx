"use client"

import { useMemo, useState } from "react"
import {
  ArrowRight, BookOpen, Check, CheckCircle2, ChevronDown, Clock3,
  Compass, ExternalLink, Lightbulb, RotateCcw, ShieldCheck, Target,
  TrendingUp, WandSparkles,
} from "lucide-react"
import {
  Bar, BarChart, CartesianGrid, Legend, PolarAngleAxis, PolarGrid,
  PolarRadiusAxis, Radar, RadarChart, Tooltip, XAxis, YAxis,
} from "recharts"
import { ChartContainer, ChartLegendContent, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import type { CareerAssessmentResults, RoadmapStage, SkillAssessment, SkillCategory } from "./career-assessment-types"
import type { Language } from "./types"

const copy = {
  en: {
    snapshot: "CAREER READINESS SNAPSHOT", readiness: "Career readiness", proficiency: "Overall skill proficiency", assessed: "Assessed level", brief: "A short assessment snapshot — not a hiring probability or guarantee.", overview: "Overview", skillsTab: "Skills & gaps", roadmapTab: "Roadmap", strengths: "What you demonstrated", focus: "Where to focus next", profileTitle: "Your skill profile", profileIntro: "CV signals are shown separately from evidence demonstrated in your answers.", compareTitle: "Current vs. target proficiency", compareIntro: "The target is a role-level reference for your selected experience level.", radarTitle: "Skill balance", radarIntro: "A quick view of your strongest assessed areas.", roleSkills: "Role skill signals", roleSkillsIntro: "General role guidance — not live job-market research.", core: "Core foundation", supporting: "Supporting", differentiator: "Optional differentiator", tools: "Tools to explore", toolsIntro: "General learning suggestions. Emerging-trend claims are not verified.", gapTitle: "Your skill-gap map", possessed: "Already demonstrated", improve: "Needs practice", missing: "Not yet demonstrated", advantage: "Potential differentiators", validate: "Needs validation", emptyGroup: "No skills in this group yet.", evidenceCv: "CV evidence", evidenceAssessment: "Assessment evidence", nextStep: "Suggested next step", skillScore: "Assessment score", target: "Role reference", marketNotice: "No live job listings, employer surveys, or labor-market statistics were consulted. These are general role recommendations, not verified demand rankings or trend data.", roadmapTitle: "Your development roadmap", roadmapIntro: "A practical sequence based on your answers and the role skills above.", stage: "Stage", duration: "Suggested pace", focusLabel: "Focus", project: "Build", outcome: "Milestone", resources: "Learning resources", markDone: "Mark stage complete", completed: "Completed", roadmapProgress: "Roadmap progress", savingProgress: "Saving roadmap progress…", progressSaveError: "Roadmap progress could not be saved. Please try again.", restart: "Start a new assessment", untaken: "Not directly tested in this short assessment", radarEmpty: "Complete more questions to see a skill balance chart.", scoreSuffix: "/ 100", roleLevel: "Selected path", moreDetails: "View evidence and coaching", closeDetails: "Hide evidence and coaching", analysisLabel: "PERSONALIZED ASSESSMENT", current: "Current", targetSeries: "Role reference", noCv: "No CV evidence supplied", assessmentOnly: "Not directly tested", aiMode: "AI-generated assessment", prototypeMode: "Prototype sample · not live AI", aiNote: "AI-generated from the CV signals and your answers; no live market feed was used.", prototypeNote: "Prototype sample: CV keyword matches and role templates scored with a simple rubric—not AI-generated.",
  },
  ar: {
    snapshot: "ملخص الجاهزية المهنية", readiness: "الجاهزية المهنية", proficiency: "إجادة المهارات إجمالاً", assessed: "المستوى المُقيّم", brief: "لقطة من تقييم قصير، وليست احتمالاً للتوظيف أو ضماناً له.", overview: "نظرة عامة", skillsTab: "المهارات والفجوات", roadmapTab: "خارطة التطوير", strengths: "ما أظهرته من نقاط قوة", focus: "ما يستحق التركيز تالياً", profileTitle: "ملف مهاراتك", profileIntro: "تظهر مؤشرات السيرة منفصلة عن الأدلة التي ظهرت في إجاباتك.", compareTitle: "الإجادة الحالية مقارنة بالهدف", compareIntro: "المستوى المستهدف مرجع للمسار ومستوى الخبرة اللذين اخترتهما.", radarTitle: "توازن المهارات", radarIntro: "نظرة سريعة على أقوى المجالات التي قيّمناها.", roleSkills: "مؤشرات مهارات المسار", roleSkillsIntro: "توصيات عامة للمسار، وليست بحثاً حياً في سوق الوظائف.", core: "أساسيات المسار", supporting: "مهارة داعمة", differentiator: "ميزة اختيارية", tools: "أدوات لاستكشافها", toolsIntro: "اقتراحات تعليمية عامة؛ لم نتحقق من اتجاهات ناشئة.", gapTitle: "خريطة فجوات المهارات", possessed: "مهارات أظهرتها بالفعل", improve: "تحتاج إلى تدريب", missing: "لم تظهر بعد", advantage: "ميزات تنافسية محتملة", validate: "تحتاج إلى تحقق", emptyGroup: "لا توجد مهارات في هذه المجموعة بعد.", evidenceCv: "الدليل من السيرة", evidenceAssessment: "الدليل من التقييم", nextStep: "الخطوة المقترحة", skillScore: "نتيجة التقييم", target: "مرجع المسار", marketNotice: "لم نستخدم إعلانات وظائف مباشرة أو استطلاعات أصحاب عمل أو إحصاءات سوق العمل. هذه توصيات عامة للمسار، وليست ترتيباً موثقاً للطلب أو بيانات عن الاتجاهات.", roadmapTitle: "خارطة تطويرك", roadmapIntro: "تسلسل عملي مبني على إجاباتك ومهارات المسار أعلاه.", stage: "المرحلة", duration: "الوتيرة المقترحة", focusLabel: "التركيز", project: "مشروع عملي", outcome: "المحطة", resources: "مصادر التعلّم", markDone: "حدّد المرحلة كمكتملة", completed: "مكتملة", roadmapProgress: "تقدم الخارطة", savingProgress: "جارٍ حفظ تقدم الخارطة…", progressSaveError: "تعذر حفظ تقدم الخارطة. حاول مرة أخرى.", restart: "بدء تقييم جديد", untaken: "لم تُختبر مباشرة في هذا التقييم القصير", radarEmpty: "أجب عن أسئلة أكثر لعرض توازن المهارات.", scoreSuffix: "/ ١٠٠", roleLevel: "المسار المختار", moreDetails: "عرض الأدلة والتوجيه", closeDetails: "إخفاء الأدلة والتوجيه", analysisLabel: "تقييم شخصي", current: "الحالي", targetSeries: "مرجع المسار", noCv: "لا يوجد دليل من السيرة", assessmentOnly: "لم تُختبر مباشرة", aiMode: "تقييم مُنشأ بالذكاء الاصطناعي", prototypeMode: "نموذج تفاعلي · ليس ذكاءً اصطناعياً مباشراً", aiNote: "أُنشئ من مؤشرات السيرة والإجابات؛ لم تُستخدم بيانات سوق مباشرة.", prototypeNote: "نموذج توضيحي: مطابقة كلمات السيرة وقوالب المسار مع تقييم مبسط، وليس تحليلاً بالذكاء الاصطناعي.",
  },
} as const

const chartConfig = {
  current: { label: "Current proficiency", color: "var(--chart-1)" },
  target: { label: "Role reference", color: "var(--chart-2)" },
} satisfies ChartConfig

const categoryOrder: SkillCategory[] = ["possessed", "improve", "missing", "advantage", "validate"]

export function CareerResultsDashboard({ results, lang, onRestart, assessmentRecordId }: { results: CareerAssessmentResults; lang: Language; onRestart: () => void; assessmentRecordId: string | null }) {
  const t = copy[lang]
  const [activeSection, setActiveSection] = useState<"overview" | "skills" | "roadmap">("overview")
  const [completedStages, setCompletedStages] = useState<number[]>(() => [...new Set(results.roadmapCompletedStages ?? [])].filter((index) => Number.isInteger(index) && index >= 0 && index < results.roadmap.length))
  const [savingProgress, setSavingProgress] = useState(false)
  const [progressError, setProgressError] = useState("")
  const scoredSkills = useMemo(() => results.skills.filter((skill) => skill.score !== null), [results.skills])
  const chartSkills = scoredSkills.slice(0, 6).map((skill) => ({
    name: skill.name,
    current: skill.score ?? 0,
    target: skill.targetScore,
  }))
  const radarSkills = scoredSkills.slice(0, 6).map((skill) => ({
    skill: skill.name.length > 16 ? `${skill.name.slice(0, 14)}…` : skill.name,
    current: skill.score ?? 0,
    target: skill.targetScore,
  }))
  const stageProgress = results.roadmap.length ? Math.round((completedStages.length / results.roadmap.length) * 100) : 0
  const groups: { key: SkillCategory; title: string; icon: typeof CheckCircle2 }[] = [
    { key: "possessed", title: t.possessed, icon: CheckCircle2 },
    { key: "improve", title: t.improve, icon: Target },
    { key: "missing", title: t.missing, icon: Compass },
    { key: "advantage", title: t.advantage, icon: TrendingUp },
    { key: "validate", title: t.validate, icon: ShieldCheck },
  ]

  const toggleStage = async (index: number) => {
    if (savingProgress) return
    const nextStages = completedStages.includes(index)
      ? completedStages.filter((stage) => stage !== index)
      : [...completedStages, index].sort((first, second) => first - second)

    if (!assessmentRecordId) {
      setCompletedStages(nextStages)
      return
    }

    setProgressError("")
    setSavingProgress(true)
    try {
      const response = await fetch("/api/career-assessment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentId: assessmentRecordId, completedStages: nextStages }),
      })
      const payload = await response.json().catch(() => null) as { completedStages?: unknown; error?: string } | null
      if (!response.ok || !Array.isArray(payload?.completedStages)) throw new Error(payload?.error || "Roadmap progress could not be saved.")
      const savedStages = payload.completedStages.filter((stage): stage is number => typeof stage === "number"
        && Number.isInteger(stage) && stage >= 0 && stage < results.roadmap.length)
      setCompletedStages(savedStages)
    } catch {
      setProgressError(t.progressSaveError)
    } finally {
      setSavingProgress(false)
    }
  }

  return (
    <div className="view-stack career-results-view">
      <section className="career-results-hero">
        <div className="career-results-hero-copy">
          <p className="career-results-eyebrow"><WandSparkles aria-hidden="true" />{t.snapshot}</p>
          <span className={`career-mode-badge mode-${results.mode}`}>{results.mode === "prototype" ? t.prototypeMode : t.aiMode}</span>
          <h1>{results.role}</h1>
          <p className="career-results-summary">{results.summary}</p>
          <p className="career-results-mode-note">{results.mode === "prototype" ? t.prototypeNote : t.aiNote}</p>
          <div className="career-role-context"><span>{t.roleLevel}</span><strong>{results.assessedLevel}</strong></div>
        </div>
        <div className="career-readiness-ring" style={{ "--readiness": `${results.readiness * 3.6}deg` } as React.CSSProperties} aria-label={`${t.readiness}: ${results.readiness}%`}>
          <div><strong>{results.readiness}%</strong><span>{t.readiness}</span></div>
        </div>
      </section>

      <div className="career-metric-grid" aria-label={t.snapshot}>
        <article className="career-metric-card"><span className="career-metric-icon metric-blue"><Target aria-hidden="true" /></span><span>{t.proficiency}</span><strong>{results.overallScore}<small>{t.scoreSuffix}</small></strong><div className="career-metric-track"><i style={{ width: `${results.overallScore}%` }} /></div></article>
        <article className="career-metric-card"><span className="career-metric-icon metric-green"><TrendingUp aria-hidden="true" /></span><span>{t.readiness}</span><strong>{results.readiness}<small>{t.scoreSuffix}</small></strong><div className="career-metric-track metric-track-green"><i style={{ width: `${results.readiness}%` }} /></div></article>
        <article className="career-metric-card"><span className="career-metric-icon metric-violet"><ShieldCheck aria-hidden="true" /></span><span>{t.assessed}</span><strong className="career-level-value">{results.assessedLevel}</strong><small className="career-metric-caption">{t.brief}</small></article>
      </div>

      <nav className="career-analysis-tabs" aria-label={lang === "ar" ? "أقسام تحليل المسار" : "Career analysis sections"}>
        {(["overview", "skills", "roadmap"] as const).map((section) => (
          <button key={section} type="button" aria-current={activeSection === section ? "page" : undefined} className={activeSection === section ? "active" : ""} onClick={() => setActiveSection(section)}>
            {section === "overview" ? t.overview : section === "skills" ? t.skillsTab : t.roadmapTab}
          </button>
        ))}
      </nav>

      {activeSection === "overview" && (
        <section className="career-results-section" aria-label={t.overview}>
          <div className="career-insight-grid">
            <article className="career-results-card career-strength-card">
              <div className="career-card-title"><span className="career-metric-icon metric-green"><CheckCircle2 aria-hidden="true" /></span><div><h2>{t.strengths}</h2><p>{lang === "ar" ? "نقاط قوة مستندة إلى إجاباتك" : "Evidence from your answers"}</p></div></div>
              <ul className="career-insight-list">{results.strengths.map((item, index) => <li key={`${item}-${index}`}><Check aria-hidden="true" /><span>{item}</span></li>)}</ul>
            </article>
            <article className="career-results-card career-focus-card">
              <div className="career-card-title"><span className="career-metric-icon metric-amber"><Lightbulb aria-hidden="true" /></span><div><h2>{t.focus}</h2><p>{lang === "ar" ? "مواطن التطوير ذات الأولوية" : "Priority development areas"}</p></div></div>
              <ul className="career-insight-list">{results.weaknesses.map((item, index) => <li key={`${item}-${index}`}><Target aria-hidden="true" /><span>{item}</span></li>)}</ul>
            </article>
          </div>

          <div className="career-chart-grid">
            <article className="career-results-card">
              <div className="career-section-heading"><div><h2>{t.radarTitle}</h2><p>{t.radarIntro}</p></div></div>
              {radarSkills.length >= 3 ? (
                <ChartContainer config={chartConfig} className="career-radar-chart">
                  <RadarChart accessibilityLayer data={radarSkills} outerRadius="72%">
                    <PolarGrid />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: "#718099", fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar dataKey="target" stroke="var(--color-target)" fill="var(--color-target)" fillOpacity={0.08} strokeDasharray="4 4" />
                    <Radar dataKey="current" stroke="var(--color-current)" fill="var(--color-current)" fillOpacity={0.22} strokeWidth={2} />
                    <Tooltip content={<ChartTooltipContent />} />
                    <Legend content={<ChartLegendContent />} />
                  </RadarChart>
                </ChartContainer>
              ) : <p className="career-empty-chart">{t.radarEmpty}</p>}
            </article>
            <article className="career-results-card">
              <div className="career-section-heading"><div><h2>{t.compareTitle}</h2><p>{t.compareIntro}</p></div></div>
              <ChartContainer config={chartConfig} className="career-comparison-chart">
                <BarChart accessibilityLayer data={chartSkills} layout="vertical" margin={{ left: 3, right: 10, top: 6, bottom: 6 }}>
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: "#8490a4", fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={100} tickLine={false} axisLine={false} tick={{ fill: "#64738a", fontSize: 10 }} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Legend content={<ChartLegendContent />} />
                  <Bar dataKey="current" fill="var(--color-current)" radius={[0, 5, 5, 0]} barSize={9} />
                  <Bar dataKey="target" fill="var(--color-target)" radius={[0, 5, 5, 0]} barSize={9} />
                </BarChart>
              </ChartContainer>
            </article>
          </div>

          <section className="career-gap-section">
            <div className="career-section-heading"><div><h2>{t.gapTitle}</h2><p>{lang === "ar" ? "استناداً إلى السيرة والإجابات ومتطلبات المسار الأساسية." : "Based on CV evidence, answers, and role fundamentals."}</p></div></div>
            <div className="career-gap-grid">
              {groups.map((group) => {
                const Icon = group.icon
                const matching = results.skills.filter((skill) => skill.category === group.key)
                return <article className={`career-gap-card gap-${group.key}`} key={group.key}><h3><Icon aria-hidden="true" />{group.title}<span>{matching.length}</span></h3>{matching.length ? <ul>{matching.slice(0, 5).map((skill) => <li key={skill.name}>{skill.name}</li>)}</ul> : <p>{t.emptyGroup}</p>}</article>
              })}
            </div>
          </section>

          <div className="career-insight-grid">
            <article className="career-results-card career-role-guidance">
              <div className="career-section-heading"><div><h2>{t.roleSkills}</h2><p>{t.roleSkillsIntro}</p></div></div>
              <div className="career-guidance-list">{results.roleSkillGuidance.map((item) => <div className="career-guidance-row" key={item.name}><span className={`career-guidance-type guidance-${item.type}`}>{item.type === "core" ? t.core : item.type === "supporting" ? t.supporting : t.differentiator}</span><div><strong>{item.name}</strong><p>{item.rationale}</p></div><span className="career-guidance-score">{item.currentScore === null ? "—" : `${item.currentScore}%`}</span></div>)}</div>
              <p className="career-market-disclaimer"><ShieldCheck aria-hidden="true" />{t.marketNotice}</p>
            </article>
            <article className="career-results-card career-tools-card">
              <div className="career-section-heading"><div><h2>{t.tools}</h2><p>{t.toolsIntro}</p></div></div>
              <ul className="career-tools-list">{results.toolsToExplore.map((tool, index) => <li key={`${tool}-${index}`}><span>{index + 1}</span>{tool}</li>)}</ul>
              <button type="button" className="career-inline-action" onClick={() => setActiveSection("roadmap")}>{t.roadmapTab}<ArrowRight aria-hidden="true" /></button>
            </article>
          </div>
        </section>
      )}

      {activeSection === "skills" && (
        <section className="career-results-section" aria-label={t.skillsTab}>
          <div className="career-section-heading career-skill-heading"><div><h2>{t.profileTitle}</h2><p>{t.profileIntro}</p></div><span>{results.skills.length} {lang === "ar" ? "مهارات" : "skills"}</span></div>
          <div className="career-skill-list">{results.skills.map((skill) => <SkillDetail key={skill.name} skill={skill} lang={lang} />)}</div>
          <p className="career-market-disclaimer"><ShieldCheck aria-hidden="true" />{t.marketNotice}</p>
        </section>
      )}

      {activeSection === "roadmap" && (
        <section className="career-results-section" aria-label={t.roadmapTab}>
          {progressError && <p className="career-inline-error" role="alert">{progressError}</p>}
          {savingProgress && <p className="career-progress-saving" role="status">{t.savingProgress}</p>}
          <div className="career-roadmap-heading"><div><p className="career-results-eyebrow"><BookOpen aria-hidden="true" />{t.roadmapTitle}</p><h2>{results.role}</h2><p>{t.roadmapIntro}</p></div><div className="career-roadmap-progress"><strong>{stageProgress}%</strong><span>{t.roadmapProgress}</span></div></div>
          <div className="career-roadmap-track"><span style={{ width: `${stageProgress}%` }} /></div>
          <div className="career-roadmap-list">{results.roadmap.map((stage, index) => <RoadmapCard key={`${stage.title}-${index}`} stage={stage} index={index} complete={completedStages.includes(index)} busy={savingProgress} lang={lang} onToggle={() => { void toggleStage(index) }} />)}</div>
        </section>
      )}

      <footer className="career-results-footer"><p>{t.brief}</p><button type="button" className="button button-outline" onClick={onRestart}><RotateCcw aria-hidden="true" />{t.restart}</button></footer>
    </div>
  )
}

function SkillDetail({ skill, lang }: { skill: SkillAssessment; lang: Language }) {
  const t = copy[lang]
  const statusLabels = lang === "ar"
    ? { strong: "قوية", intermediate: "متوسطة", improve: "تحتاج إلى تطوير", validate: "تحتاج إلى تحقق" }
    : { strong: "Strong", intermediate: "Intermediate", improve: "Needs improvement", validate: "Needs validation" }
  const categoryLabels: Record<SkillCategory, string> = lang === "ar"
    ? { possessed: "مُثبتة", improve: "تطوير", missing: "فجوة", advantage: "ميزة إضافية", validate: "تحقق" }
    : { possessed: "Demonstrated", improve: "Develop", missing: "Gap", advantage: "Differentiator", validate: "Validate" }

  return (
    <details className={`career-skill-detail skill-${skill.status}`}>
      <summary>
        <span className="career-skill-name">{skill.name}</span>
        <span className={`career-skill-badge status-${skill.status}`}>{statusLabels[skill.status]}</span>
        <span className="career-skill-score">{skill.score === null ? "—" : `${skill.score}%`}</span>
        <ChevronDown className="career-skill-chevron" aria-hidden="true" />
      </summary>
      <div className="career-skill-evidence">
        <span className={`career-gap-tag category-${skill.category}`}>{categoryLabels[skill.category]}</span>
        {skill.score === null && <p className="career-evidence-note">{t.untaken}</p>}
        <EvidenceBlock title={t.evidenceCv} content={skill.cvEvidence ?? t.noCv} muted={!skill.cvEvidence} />
        <EvidenceBlock title={t.evidenceAssessment} content={skill.assessmentEvidence || t.assessmentOnly} muted={!skill.assessmentEvidence} />
        <EvidenceBlock title={t.nextStep} content={skill.recommendation} />
        <div className="career-target-caption"><span>{t.skillScore}: {skill.score === null ? t.assessmentOnly : `${skill.score}%`}</span><span>{t.target}: {skill.targetScore}%</span></div>
        <div className="career-skill-evidence-track"><span style={{ width: `${skill.score ?? 0}%` }} /><i style={{ insetInlineStart: `${skill.targetScore}%` }} /></div>
      </div>
    </details>
  )
}

function EvidenceBlock({ title, content, muted = false }: { title: string; content: string; muted?: boolean }) {
  return <div className={`career-evidence-block ${muted ? "is-muted" : ""}`}><strong>{title}</strong><p>{content}</p></div>
}

function RoadmapCard({ stage, index, complete, busy, lang, onToggle }: { stage: RoadmapStage; index: number; complete: boolean; busy: boolean; lang: Language; onToggle: () => void }) {
  const t = copy[lang]
  return (
    <article className={`career-roadmap-stage ${complete ? "is-complete" : ""}`}>
      <div className="career-roadmap-stage-marker">{complete ? <Check aria-hidden="true" /> : <span>{String(index + 1).padStart(2, "0")}</span>}</div>
      <div className="career-roadmap-stage-content">
        <div className="career-roadmap-stage-top"><div><span className="career-stage-label">{t.stage} {index + 1}</span><h3>{stage.title}</h3></div><span className="career-stage-duration"><Clock3 aria-hidden="true" />{stage.duration}</span></div>
        <p className="career-stage-focus"><strong>{t.focusLabel}:</strong> {stage.focus}</p>
        <div className="career-roadmap-detail-grid"><div><span>{t.project}</span><p>{stage.project}</p></div><div><span>{t.outcome}</span><p>{stage.outcome}</p></div></div>
        {stage.topics.length > 0 && <ul className="career-topic-list">{stage.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>}
        <div className="career-resource-list"><strong>{t.resources}</strong>{stage.resources.map((resource) => <a key={resource.url} href={resource.url} target="_blank" rel="noreferrer">{resource.label}<ExternalLink aria-hidden="true" /></a>)}</div>
        <button type="button" aria-pressed={complete} className={`button ${complete ? "button-secondary" : "button-outline"} career-stage-toggle`} disabled={busy} onClick={onToggle}>{complete ? <CheckCircle2 aria-hidden="true" /> : <Check aria-hidden="true" />}{complete ? t.completed : t.markDone}</button>
      </div>
    </article>
  )
}
