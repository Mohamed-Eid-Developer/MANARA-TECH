"use client"

import { useState } from "react"
import {
  Activity, ArrowRight, BadgeCheck, BookOpen, Braces, Check, Code2,
  Flame, GitBranch, Lightbulb, Sparkles, Trophy,
} from "lucide-react"
import type { Language } from "./types"

const experienceCopy = {
  en: {
    previewKicker: "A LOOK INSIDE FEYNLOOP",
    previewTitle: "See your journey take shape.",
    previewLead: "A clear view of what you already know, what to learn next, and the progress you make along the way.",
    previewPoints: ["A role-fit snapshot", "A roadmap built around your gaps", "Progress you can see and share"],
    previewCta: "Choose your starting point",
    dashboardTitle: "Your career dashboard",
    dashboardRole: "Frontend developer",
    match: "Role match",
    skills: "Your skills",
    skillNames: ["JavaScript", "Problem solving", "Portfolio projects"],
    roadmap: "Your learning roadmap",
    roadmapProgress: "2 of 5 milestones",
    completed: "Completed",
    inProgress: "In progress",
    nextUp: "Next up · Build a project",
    skillAnalysis: "Skill gap analysis",
    gapLabel: "3 skills to strengthen",
    challengeKicker: "A QUICK BRAIN BREAK",
    challengeTitle: "Learn by playing.",
    challengeLead: "Try a tiny coding challenge. Pick an answer to earn your first points—no account needed.",
    challengePrompt: "What number does this loop add to total?",
    chooseAnswer: "Choose one answer",
    checkAnswer: "Check my answer",
    selectFirst: "Choose an answer to continue.",
    tryAgain: "Not quite—try another answer.",
    correct: "That’s right! The loop adds 1 + 2 + 3.",
    reward: "+25 XP earned",
    badge: "Loop Learner badge unlocked",
    streak: "Your streak preview",
    weekDays: ["M", "T", "W", "T", "F", "S", "S"],
    days: "days in a row",
    leaderboard: "Weekly leaderboard",
    rank: "You could be here",
    xp: "XP this week",
    growthKicker: "SMALL STEPS, REAL PROGRESS",
    growthTitle: "Your progress, your growth.",
    growthLead: "Build confidence one skill at a time. FeynLoop helps you spot the gaps, practice with purpose, and keep evidence of what you can do.",
    stages: [
      { title: "Discover skills", text: "See your strengths and the skills your goal calls for.", metric: "Your starting point" },
      { title: "Learn new concepts", text: "Follow short, focused lessons selected for your roadmap.", metric: "A clear next step" },
      { title: "Practice challenges", text: "Turn new knowledge into confidence with hands-on practice.", metric: "Practice makes progress" },
      { title: "Build real projects", text: "Create useful work that demonstrates how you apply a skill.", metric: "Proof you can show" },
      { title: "Validate & track", text: "Review milestones, celebrate progress, and see what to strengthen next.", metric: "Growth you can measure" },
    ],
    growthCard: "Your progress at a glance",
    growthSkills: "Skills strengthened",
    growthProjects: "Projects completed",
    growthEvidence: "Practical evidence, built by you",
    growthBadge: "Consistent learner",
  },
  ar: {
    previewKicker: "لمحة من داخل فين لوب",
    previewTitle: "شاهدي رحلتك وهي تتشكل.",
    previewLead: "رؤية واضحة لما تتقنينه بالفعل، وما يمكنك تعلمه تالياً، والتقدم الذي تحرزينه في الطريق.",
    previewPoints: ["ملخص لمدى توافقك مع الدور", "خارطة تعلم تسد فجواتك", "تقدم يمكنك متابعته ومشاركته"],
    previewCta: "اختاري نقطة البداية",
    dashboardTitle: "لوحة مسارك المهني",
    dashboardRole: "مطورة واجهات أمامية",
    match: "التوافق مع الدور",
    skills: "مهاراتك",
    skillNames: ["JavaScript", "حل المشكلات", "مشاريع معرض الأعمال"],
    roadmap: "خارطة التعلم",
    roadmapProgress: "محطتان من 5",
    completed: "مكتمل",
    inProgress: "قيد التقدم",
    nextUp: "التالي · أنجزي مشروعاً",
    skillAnalysis: "تحليل فجوات المهارات",
    gapLabel: "3 مهارات للتطوير",
    challengeKicker: "استراحة ذهنية سريعة",
    challengeTitle: "تعلّمي باللعب.",
    challengeLead: "جرّبي تحدياً برمجياً صغيراً. اختاري إجابة لتحصلي على أولى نقاطك، دون الحاجة إلى حساب.",
    challengePrompt: "ما الرقم الذي تضيفه هذه الحلقة إلى المجموع؟",
    chooseAnswer: "اختاري إجابة واحدة",
    checkAnswer: "تحققي من إجابتي",
    selectFirst: "اختاري إجابة للمتابعة.",
    tryAgain: "ليست الإجابة الصحيحة، جرّبي خياراً آخر.",
    correct: "أحسنتِ! تضيف الحلقة 1 + 2 + 3.",
    reward: "+25 نقطة خبرة",
    badge: "حصلتِ على شارة متعلمة الحلقات",
    streak: "معاينة سلسلة التعلم",
    weekDays: ["ن", "ث", "ر", "خ", "ج", "س", "ح"],
    days: "أيام متتالية",
    leaderboard: "قائمة المتصدرات الأسبوعية",
    rank: "يمكن أن يكون اسمك هنا",
    xp: "نقطة هذا الأسبوع",
    growthKicker: "خطوات صغيرة، تقدم حقيقي",
    growthTitle: "تقدمكِ، ونموكِ.",
    growthLead: "ابني ثقتك مهارة بعد أخرى. تساعدك فين لوب على اكتشاف الفجوات، والتدرب بهدف، والاحتفاظ بدليل على ما تستطيعين إنجازه.",
    stages: [
      { title: "اكتشفي مهاراتك", text: "تعرّفي على نقاط قوتك والمهارات التي يتطلبها هدفك.", metric: "نقطة البداية" },
      { title: "تعلّمي مفاهيم جديدة", text: "اتبعي دروساً قصيرة ومركزة تناسب خارطة تعلمك.", metric: "خطوتك التالية" },
      { title: "تدرّبي بالتحديات", text: "حوّلي المعرفة الجديدة إلى ثقة من خلال التطبيق العملي.", metric: "التدريب يصنع التقدم" },
      { title: "أنجزي مشاريع حقيقية", text: "أنشئي أعمالاً مفيدة تبيّن كيف تطبقين مهاراتك.", metric: "دليل يمكنك عرضه" },
      { title: "تحققي من تقدمك", text: "راجعي محطاتك واحتفي بتقدمك وحددي ما يحتاج إلى تطوير.", metric: "نمو قابل للقياس" },
    ],
    growthCard: "ملخص تقدمك",
    growthSkills: "مهارات تم تطويرها",
    growthProjects: "مشاريع مكتملة",
    growthEvidence: "دليل عملي أنجزته بنفسك",
    growthBadge: "متعلّمة مستمرة",
  },
}

export function LandingExperience({ lang }: { lang: Language }) {
  const t = experienceCopy[lang]

  return (
    <>
      <section className="public-section journey-preview-section" id="journey-preview" aria-labelledby="journey-preview-title">
        <div className="section-heading">
          <span className="section-kicker">{t.previewKicker}</span>
          <h2 id="journey-preview-title">{t.previewTitle}</h2>
          <p>{t.previewLead}</p>
        </div>
        <div className="journey-preview-layout">
          <div className="journey-preview-copy">
            <div className="preview-benefits">
              {t.previewPoints.map((point) => <div className="preview-benefit" key={point}><span><Check size={14} /></span>{point}</div>)}
            </div>
            <a className="preview-start-link" href="#choose-path">{t.previewCta}<ArrowRight size={16} /></a>
          </div>
          <div className="platform-preview" aria-label={t.dashboardTitle}>
            <div className="platform-preview-topbar"><span className="preview-brand-mark" aria-hidden="true"><i /><i /><i /></span><span className="platform-preview-title">{t.dashboardTitle}</span><span className="preview-profile" aria-hidden="true">F</span></div>
            <div className="platform-preview-body">
              <div className="preview-welcome"><div><span className="preview-overline">{t.dashboardRole}</span><h3>{t.skillAnalysis}</h3></div><div className="match-score"><span>{t.match}</span><strong>78%</strong></div></div>
              <div className="preview-skill-grid">
                <div className="preview-skill-panel"><div className="preview-panel-heading"><strong>{t.skills}</strong><span>{t.gapLabel}</span></div>
                  {[82, 64, 48].map((value, index) => <div className="preview-skill-row" key={t.skillNames[index]}><div><span>{t.skillNames[index]}</span><strong>{value}%</strong></div><div className="preview-progress-track" role="progressbar" aria-label={`${t.skillNames[index]} ${t.skills}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><span style={{ width: `${value}%` }} /></div></div>)}
                </div>
                <div className="preview-roadmap-panel"><div className="preview-panel-heading"><strong>{t.roadmap}</strong><span>{t.roadmapProgress}</span></div><div className="preview-roadmap-track"><span /></div>
                  <div className="preview-milestone is-complete"><span><Check size={11} /></span><div><strong>{lang === "ar" ? "أساسيات الويب" : "Web foundations"}</strong><small>{t.completed}</small></div></div>
                  <div className="preview-milestone is-complete"><span><Check size={11} /></span><div><strong>{lang === "ar" ? "أساسيات JavaScript" : "JavaScript essentials"}</strong><small>{t.completed}</small></div></div>
                  <div className="preview-milestone is-active"><span><BookOpen size={11} /></span><div><strong>{t.nextUp}</strong><small>{t.inProgress}</small></div></div>
                </div>
              </div>
              <div className="preview-dashboard-footer"><span><Activity size={14} />{lang === "ar" ? "تقدمك هذا الأسبوع" : "Your progress this week"}</span><strong>+12%</strong><div className="preview-sparkline" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="public-section challenge-preview-section" id="learn-by-playing" aria-labelledby="challenge-preview-title">
        <div className="challenge-preview-heading"><div className="section-heading"><span className="section-kicker">{t.challengeKicker}</span><h2 id="challenge-preview-title">{t.challengeTitle}</h2><p>{t.challengeLead}</p></div></div>
        <div className="challenge-preview-layout">
          <ChallengeCard lang={lang} />
          <aside className="gamification-preview" aria-label={t.streak}>
            <div className="streak-preview-card"><span className="gamification-icon streak-icon"><Flame size={19} /></span><div><span>{t.streak}</span><strong>4 <small>{t.days}</small></strong></div><div className="streak-week" aria-label={lang === "ar" ? "سلسلة تعلم لأربعة أيام" : "4 day streak"}>{t.weekDays.map((day, index) => <i className={index < 3 ? "is-done" : index === 3 ? "is-today" : ""} key={`${day}-${index}`}>{day}</i>)}</div></div>
            <div className="leaderboard-preview-card"><div className="leaderboard-heading"><span className="gamification-icon trophy-icon"><Trophy size={18} /></span><strong>{t.leaderboard}</strong></div><div className="leaderboard-row"><span className="leader-rank">01</span><span className="leader-avatar">M</span><span className="leader-name">Maya</span><strong>120 <small>XP</small></strong></div><div className="leaderboard-row"><span className="leader-rank">02</span><span className="leader-avatar learner-avatar">F</span><span className="leader-name">{t.rank}</span><strong>95 <small>{t.xp}</small></strong></div></div>
          </aside>
        </div>
      </section>

      <section className="public-section growth-section" id="progress-journey" aria-labelledby="growth-title">
        <div className="section-heading"><span className="section-kicker">{t.growthKicker}</span><h2 id="growth-title">{t.growthTitle}</h2><p>{t.growthLead}</p></div>
        <div className="growth-steps" role="list">
          {t.stages.map((stage, index) => {
            const Icon = [Lightbulb, BookOpen, Code2, GitBranch, BadgeCheck][index]
            return <article className="growth-step" role="listitem" key={stage.title}><span className={`growth-step-icon growth-step-icon-${index}`}><Icon size={19} /></span><span className="growth-step-number">0{index + 1}</span><h3>{stage.title}</h3><p>{stage.text}</p><span className="growth-step-metric">{stage.metric}</span></article>
          })}
        </div>
        <div className="growth-summary-card"><div className="growth-summary-icon"><Sparkles size={17} /></div><div className="growth-summary-copy"><span>{t.growthCard}</span><strong>{t.growthEvidence}</strong></div><div className="growth-summary-stat"><span>{t.growthSkills}</span><strong>08</strong><div className="growth-summary-track"><span /></div></div><div className="growth-summary-stat"><span>{t.growthProjects}</span><strong>03</strong><div className="growth-project-dots" aria-hidden="true"><i /><i /><i /></div></div><span className="growth-badge"><Trophy size={13} />{t.growthBadge}</span></div>
      </section>
    </>
  )
}

function ChallengeCard({ lang }: { lang: Language }) {
  const t = experienceCopy[lang]
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<"idle" | "wrong" | "correct">("idle")
  const answers = ["3", "5", "6"]

  const checkAnswer = () => {
    if (!selectedAnswer) {
      setFeedback("wrong")
      return
    }
    setFeedback(selectedAnswer === "6" ? "correct" : "wrong")
  }

  return (
    <div className={`mini-challenge-card${feedback === "correct" ? " is-solved" : ""}`}>
      <div className="mini-challenge-topline"><span className="challenge-type"><Braces size={14} />{lang === "ar" ? "تحدي برمجي · مبتدئ" : "CODING · BEGINNER"}</span><span className="challenge-xp"><Sparkles size={13} />25 XP</span></div>
      <h3>{t.challengePrompt}</h3>
      <pre className="challenge-code"><code>{"let total = 0;\nfor (let step = 1; step <= 3; step++) {\n  total += step;\n}"}</code></pre>
      <div className="challenge-answer-label" id="challenge-answer-label">{t.chooseAnswer}</div>
      <div className="challenge-answer-options" role="group" aria-labelledby="challenge-answer-label">
        {answers.map((answer) => <button className={selectedAnswer === answer ? "is-selected" : ""} type="button" key={answer} aria-pressed={selectedAnswer === answer} disabled={feedback === "correct"} onClick={() => { setSelectedAnswer(answer); setFeedback("idle") }}>{answer}</button>)}
      </div>
      {feedback === "correct" ? <div className="challenge-feedback is-correct" role="status" aria-live="polite"><span className="reward-burst"><Trophy size={17} /></span><span><strong>{t.correct}</strong><small>{t.reward} · {t.badge}</small></span></div> : feedback === "wrong" ? <div className="challenge-feedback is-wrong" role="status" aria-live="polite">{selectedAnswer ? t.tryAgain : t.selectFirst}</div> : <div className="challenge-feedback challenge-feedback-empty" aria-live="polite" />}
      <button className="challenge-submit" type="button" onClick={checkAnswer} disabled={feedback === "correct"}>{feedback === "correct" ? <><Check size={15} />{t.reward}</> : <>{t.checkAnswer}<ArrowRight size={15} /></>}</button>
    </div>
  )
}
