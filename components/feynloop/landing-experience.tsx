"use client"

import Image from "next/image"
import { useState } from "react"
import {
  ArrowRight, Bell, Braces, BriefcaseBusiness, Check, Activity, ChevronDown,
  CircleCheck, Code2, Crown, Flame, Gauge, GraduationCap, LayoutDashboard,
  Medal, Search, Sparkles, Target, TrendingUp, Trophy, Zap,
} from "lucide-react"
import type { Language } from "./types"

const experienceCopy = {
  en: {
    previewKicker: "A LOOK INSIDE MANARA TECH",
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
    growthLead: "Build confidence one skill at a time. MANARA TECH helps you spot the gaps, practice with purpose, and keep evidence of what you can do.",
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
    previewKicker: "لمحة من داخل MANARA TECH",
    previewTitle: "شاهد رحلتك وهي تتشكل.",
    previewLead: "رؤية واضحة لما تجيده بالفعل، وما يمكنك تعلمه تالياً، والتقدم الذي تحرزه في الطريق.",
    previewPoints: ["ملخص لمدى توافقك مع الدور", "خارطة تعلم تسد فجواتك", "تقدم يمكنك متابعته ومشاركته"],
    previewCta: "اختر نقطة البداية",
    dashboardTitle: "لوحة مسارك المهني",
    dashboardRole: "مطور واجهات أمامية",
    match: "التوافق مع الدور",
    skills: "مهاراتك",
    skillNames: ["JavaScript", "حل المشكلات", "مشاريع معرض الأعمال"],
    roadmap: "خارطة التعلم",
    roadmapProgress: "محطتان من 5",
    completed: "مكتمل",
    inProgress: "قيد التقدم",
    nextUp: "التالي · أنجز مشروعاً",
    skillAnalysis: "تحليل فجوات المهارات",
    gapLabel: "3 مهارات للتطوير",
    challengeKicker: "استراحة ذهنية سريعة",
    challengeTitle: "تعلّم باللعب.",
    challengeLead: "جرّب تحدياً برمجياً صغيراً. اختر إجابة لتحصل على أولى نقاطك، دون الحاجة إلى حساب.",
    challengePrompt: "ما الرقم الذي تضيفه هذه الحلقة إلى المجموع؟",
    chooseAnswer: "اختر إجابة واحدة",
    checkAnswer: "تحقق من إجابتي",
    selectFirst: "اختر إجابة للمتابعة.",
    tryAgain: "ليست الإجابة الصحيحة، جرّب خياراً آخر.",
    correct: "أحسنت! تضيف الحلقة 1 + 2 + 3.",
    reward: "+25 نقطة خبرة",
    badge: "حصلت على شارة متعلم الحلقات",
    streak: "معاينة سلسلة التعلم",
    weekDays: ["ن", "ث", "ر", "خ", "ج", "س", "ح"],
    days: "أيام متتالية",
    leaderboard: "قائمة المتصدرين الأسبوعية",
    rank: "يمكن أن يكون اسمك هنا",
    xp: "نقطة هذا الأسبوع",
    growthKicker: "خطوات صغيرة، تقدم حقيقي",
    growthTitle: "تقدمك، ونموك.",
    growthLead: "ابنِ ثقتك مهارة بعد أخرى. تساعدك MANARA TECH على اكتشاف الفجوات، والتدرب بهدف، والاحتفاظ بدليل على ما تستطيع إنجازه.",
    stages: [
      { title: "اكتشف مهاراتك", text: "تعرّف على نقاط قوتك والمهارات التي يتطلبها هدفك.", metric: "نقطة البداية" },
      { title: "تعلّم مفاهيم جديدة", text: "اتبع دروساً قصيرة ومركزة تناسب خارطة تعلمك.", metric: "خطوتك التالية" },
      { title: "تدرّب بالتحديات", text: "حوّل المعرفة الجديدة إلى ثقة من خلال التطبيق العملي.", metric: "التدريب يصنع التقدم" },
      { title: "أنجز مشاريع حقيقية", text: "أنشئ أعمالاً مفيدة تبيّن كيف تطبق مهاراتك.", metric: "دليل يمكنك عرضه" },
      { title: "تحقق من تقدمك", text: "راجع محطاتك واحتفل بتقدمك وحدد ما يحتاج إلى تطوير.", metric: "نمو قابل للقياس" },
    ],
    growthCard: "ملخص تقدمك",
    growthSkills: "مهارات تم تطويرها",
    growthProjects: "مشاريع مكتملة",
    growthEvidence: "دليل عملي أنجزته بنفسك",
    growthBadge: "متعلّم مستمر",
  },
}

const faqCopy = {
  en: {
    kicker: "A FEW THINGS YOU MAY BE WONDERING",
    title: "Frequently Asked Questions",
    lead: "Clear answers about finding a path and building skills with MANARA TECH.",
    items: [
      { question: "What is MANARA TECH?", answer: "MANARA TECH is a career-learning platform that helps you explore possible career directions or build skills for a role you have in mind." },
      { question: "How do the learning paths work?", answer: "Discover My Path starts with your interests and helps you explore roles and a learning roadmap. Analyze My Career compares your CV and skills with a target role so you can focus on skill gaps." },
      { question: "Who can use MANARA TECH?", answer: "Anyone exploring a career direction or preparing for a role can use MANARA TECH. You can start without a specific goal or come with one already in mind." },
      { question: "How does progress tracking work?", answer: "Your roadmap and dashboard show milestones, completed activities, skill development, and next steps so you can see what you have done and what to focus on." },
      { question: "Can I switch between learning paths?", answer: "Yes. Choose the path that fits your current goal; you can explore another direction or target a different role whenever your plans change." },
      { question: "Is MANARA TECH suitable for beginners?", answer: "Yes. Start with guided career exploration or a role goal, then work through focused learning steps and hands-on challenges at your own pace." },
      { question: "How does MANARA TECH personalize learning?", answer: "Your assessment, or your CV and target role, help shape the roles and skills in your roadmap so you can focus on the gaps that matter for your goal." },
    ],
  },
  ar: {
    kicker: "إجابات عن أسئلتك",
    title: "الأسئلة الشائعة",
    lead: "إجابات واضحة حول اختيار المسار وبناء المهارات مع MANARA TECH.",
    items: [
      { question: "ما هي MANARA TECH؟", answer: "MANARA TECH منصة للتعلم والتطور المهني تساعدك على استكشاف اتجاهات مهنية أو بناء مهارات لدور تطمح إليه." },
      { question: "كيف تعمل مسارات التعلم؟", answer: "يبدأ مسار اكتشف مسارك باهتماماتك ويساعدك على استكشاف المهن وخارطة التعلم. أما حلّل مسارك المهني فيقارن سيرتك ومهاراتك بدور مستهدف لتحديد الفجوات." },
      { question: "من يمكنه استخدام MANARA TECH؟", answer: "يمكن لأي شخص يستكشف اتجاهاً مهنياً أو يستعد لدور وظيفي استخدام MANARA TECH. يمكنك البدء دون هدف محدد أو مع مهنة تطمح إليها." },
      { question: "كيف أتابع تقدمي؟", answer: "تعرض خارطة التعلم ولوحة المعلومات المحطات والأنشطة المكتملة وتطور المهارات والخطوات التالية لتعرف ما أنجزته وما يمكنك التركيز عليه." },
      { question: "هل يمكنني التبديل بين مسارات التعلم؟", answer: "نعم. اختر المسار الأنسب لهدفك الحالي، ويمكنك استكشاف اتجاه آخر أو استهداف دور مختلف عندما تتغير خططك." },
      { question: "هل تناسب MANARA TECH المبتدئين؟", answer: "نعم. ابدأ باستكشاف مهني موجه أو بهدف وظيفي، ثم تابع خطوات تعلم مركزة وتحديات عملية بالسرعة التي تناسبك." },
      { question: "كيف تخصص MANARA TECH تجربة التعلم؟", answer: "تساعد إجابات التقييم، أو سيرتك والدور المستهدف، على تشكيل الأدوار والمهارات في خارطة التعلم كي تركز على الفجوات المناسبة لهدفك." },
    ],
  },
}

export function LandingExperience({ lang }: { lang: Language }) {
  const t = experienceCopy[lang]
  const faq = faqCopy[lang]
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <>
      <section className="public-section challenge-preview-section" id="learn-by-playing" aria-labelledby="challenge-preview-title">
        <div className="challenge-preview-heading"><div className="section-heading"><span className="section-kicker">{t.challengeKicker}</span><h2 id="challenge-preview-title">{t.challengeTitle}</h2><p>{t.challengeLead}</p></div></div>
        <div className="challenge-preview-layout">
          <ChallengeCard lang={lang} />
          <aside className="gamification-preview" aria-label={t.streak}>
            <div className="streak-preview-card"><span className="gamification-icon streak-icon"><Flame size={19} /></span><div><span>{t.streak}</span><strong>4 <small>{t.days}</small></strong></div><div className="streak-week" aria-label={lang === "ar" ? "سلسلة تعلم لأربعة أيام" : "4 day streak"}>{t.weekDays.map((day, index) => <i className={index < 3 ? "is-done" : index === 3 ? "is-today" : ""} key={`${day}-${index}`}>{day}</i>)}</div></div>
            <div className="leaderboard-preview-card"><div className="leaderboard-heading"><span className="gamification-icon trophy-icon"><Trophy size={18} /></span><strong>{t.leaderboard}</strong></div><div className="leaderboard-row"><span className="leader-rank">01</span><span className="leader-avatar">M</span><span className="leader-name">Maya</span><strong>120 <small>XP</small></strong></div><div className="leaderboard-row"><span className="leader-rank">02</span><span className="leader-avatar learner-avatar">{lang === "ar" ? "ع" : "F"}</span><span className="leader-name">{t.rank}</span><strong>95 <small>{t.xp}</small></strong></div></div>
          </aside>
        </div>
      </section>

      <section className="public-section faq-section" id="faq" aria-labelledby="faq-title">
        <div className="section-heading"><span className="section-kicker">{faq.kicker}</span><h2 id="faq-title">{faq.title}</h2><p>{faq.lead}</p></div>
        <div className="faq-list">
          {faq.items.map((item, index) => {
            const isOpen = openFaq === index
            const answerId = `faq-answer-${index}`
            return (
              <article className={`faq-item${isOpen ? " is-open" : ""}`} key={item.question}>
                <h3><button className="faq-question" type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => setOpenFaq(isOpen ? null : index)}><span>{item.question}</span><span className="faq-toggle" aria-hidden="true"><ChevronDown size={18} /></span></button></h3>
                <div className="faq-answer" id={answerId} data-open={isOpen} aria-hidden={!isOpen}><div className="faq-answer-inner"><p>{item.answer}</p></div></div>
              </article>
            )
          })}
        </div>
      </section>
    </>
  )
}

export function CareerDashboardPreview({ lang }: { lang: Language }) {
  const ar = lang === "ar"
  const [period, setPeriod] = useState<"30d" | "90d">("90d")
  const copy = ar ? {
    title: "ذكاء المسار المهني", dashboard: "لوحة المسار", roadmapNav: "خارطة التعلم", marketNav: "رؤى السوق", search: "بحث", welcome: "صباح الخير، عمر", subtitle: "رحلتك إلى مصمم منتجات الذكاء الاصطناعي", role: "مصمم منتجات الذكاء الاصطناعي", updated: "تم التحديث الآن", readiness: "الجاهزية المهنية", outOf: "من أصل 100", readinessText: "أنت على بُعد 4 مهارات من الجاهزية للدور المستهدف.", insight: "اقتراح الذكاء الاصطناعي", insightText: "ركّز على النمذجة بالذكاء الاصطناعي هذا الأسبوع لرفع توافقك المتوقع.", skillsCovered: "مهارات مثبتة", projects: "مشاريع المعرض", demand: "طلب السوق", gap: "فجوة مهارة واحدة ذات أولوية", analysis: "تحليل فجوة المهارات", compare: "مستواك الحالي مقابل متطلبات الدور", current: "مستواك", required: "متطلبات السوق", strong: "قوي", developing: "قيد التطوير", focus: "أولوية", skills: ["استراتيجية المنتج", "فيجما وأنظمة التصميم", "أبحاث المستخدمين", "سرد البيانات", "النمذجة بالذكاء الاصطناعي"], market: "إشارات السوق", demandLabel: "مؤشر الطلب", demandUp: "زيادة سنوية", trending: "أكثر المهارات طلباً", trendSkills: ["نمذجة الذكاء الاصطناعي", "أنظمة التصميم", "تحليلات المنتج"], roadmap: "خارطتك الشخصية", roadmapSub: "5 محطات · 3 مكتملة", viewRoadmap: "عرض الخارطة", milestones: ["أساسيات التصميم", "أبحاث المستخدمين", "استراتيجية المنتج", "النمذجة بالذكاء الاصطناعي", "مشروع معرض الأعمال"], done: "مكتمل", inProgress: "قيد التنفيذ", next: "التالي", growth: "تحليلات نمو المهارات", growthSub: "متوسط التوافق مع الدور", last30: "30 يوماً", last90: "90 يوماً", thisPeriod: "خلال هذه الفترة", up: "نقاط", game: "زخم التعلّم", level: "المستوى", xp: "نقطة خبرة", streak: "سلسلة الأيام", rank: "الترتيب", days: "يوماً", leaderboard: "أفضل 8%", chartMonths: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو"], periodValues: ["61", "65", "68", "72", "75", "78"], weeklyGrowth: "+12% هذا الشهر", view: "عرض التفاصيل", profile: "ملف عمر الشخصي", levelLabel: "مصمم ناشئ"
  } : {
    title: "Career intelligence", dashboard: "Overview", roadmapNav: "My roadmap", marketNav: "Market insights", search: "Search", welcome: "Good morning, Maya", subtitle: "Your journey to AI product designer", role: "AI product designer", updated: "Updated just now", readiness: "Career readiness", outOf: "out of 100", readinessText: "You are 4 skills away from your target role readiness.", insight: "AI career insight", insightText: "Focus on AI prototyping this week to lift your projected role fit.", skillsCovered: "Skills validated", projects: "Portfolio projects", demand: "Market demand", gap: "1 priority skill gap", analysis: "AI skill gap analysis", compare: "Your current level vs. role requirements", current: "Your level", required: "Market req.", strong: "Strong", developing: "Developing", focus: "Focus next", skills: ["Product strategy", "Figma & design systems", "User research", "Data storytelling", "AI prototyping"], market: "Market signals", demandLabel: "Demand index", demandUp: "YoY growth", trending: "Most requested skills", trendSkills: ["AI prototyping", "Design systems", "Product analytics"], roadmap: "Your learning roadmap", roadmapSub: "5 milestones · 3 complete", viewRoadmap: "View roadmap", milestones: ["Design foundations", "User research", "Product strategy", "AI prototyping", "Portfolio project"], done: "Complete", inProgress: "In progress", next: "Up next", growth: "Skill growth analytics", growthSub: "Average role-fit score", last30: "30 days", last90: "90 days", thisPeriod: "this period", up: "pts", game: "Learning momentum", level: "LEVEL", xp: "TOTAL XP", streak: "DAY STREAK", rank: "RANK", days: "days", leaderboard: "Top 8%", chartMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], periodValues: ["61", "65", "68", "72", "75", "78"], weeklyGrowth: "+12% this month", view: "View details", profile: "Maya’s profile", levelLabel: "Rising designer"
  }
  const skills = [
    { current: 82, target: 90, status: "strong" },
    { current: 74, target: 85, status: "strong" },
    { current: 68, target: 80, status: "developing" },
    { current: 52, target: 76, status: "developing" },
    { current: 41, target: 72, status: "focus" },
  ]
  const values = period === "90d" ? [61, 65, 68, 72, 75, 78] : [70, 71, 73, 74, 76, 78]
  const chartPoints = values.map((value, index) => `${18 + index * 54},${92 - (value - 55) * 2}`).join(" ")

  return (
    <div className="platform-preview career-preview" role="region" aria-label={copy.title}>
      <div className="career-preview-topbar">
        <div className="career-preview-brand"><span className="preview-brand-mark" aria-hidden="true"><Image src="/manara-symbol.svg" alt="" width={36} height={36} /></span><strong>MANARA TECH</strong><span className="career-brand-divider" /><span>{copy.title}</span></div>
        <div className="career-preview-actions"><span className="career-live-status"><i />{copy.updated}</span><span className="career-toolbar-icon" aria-hidden="true"><Search /></span><span className="career-toolbar-icon" aria-hidden="true"><Bell /></span><span className="career-avatar" aria-label={copy.profile}>M</span></div>
      </div>
      <div className="career-preview-shell">
        <aside className="career-preview-sidebar" aria-label={ar ? "قائمة لوحة المعلومات" : "Dashboard navigation"}>
          <span className="career-side-active" aria-label={copy.dashboard}><LayoutDashboard /></span><span aria-label={copy.roadmapNav}><GraduationCap /></span><span aria-label={copy.marketNav}><TrendingUp /></span><span aria-label={ar ? "الإنجازات" : "Achievements"}><Trophy /></span>
          <span className="career-side-spacer" /><span className="career-side-avatar">M</span>
        </aside>
        <div className="career-preview-content">
          <div className="career-dashboard-heading"><div><span>{copy.welcome}</span><h3>{copy.subtitle}</h3></div><span className="career-role-select" aria-hidden="true"><BriefcaseBusiness />{copy.role}<ChevronDown /></span></div>
          <div className="career-readiness-grid">
            <section className="career-readiness-card" aria-label={copy.readiness}>
              <div className="readiness-copy"><span className="career-overline"><Sparkles />{copy.readiness}</span><h4>{copy.role}</h4><p>{copy.readinessText}</p><div className="readiness-tags"><span><CircleCheck />{copy.skillsCovered} <b>14/18</b></span><span><Target />{copy.projects} <b>3/5</b></span></div></div>
              <div className="readiness-visual"><div className="readiness-ring" role="progressbar" aria-label={copy.readiness} aria-valuemin={0} aria-valuemax={100} aria-valuenow={78}><span><strong>78</strong><small>%</small><em>{copy.outOf}</em></span></div><div className="readiness-ring-label"><TrendingUp />{copy.weeklyGrowth}</div></div>
              <div className="career-ai-note"><span><Sparkles /></span><div><strong>{copy.insight}</strong><p>{copy.insightText}</p></div><ArrowRight /></div>
            </section>
            <div className="career-summary-stack"><div className="career-summary-card"><span className="summary-icon summary-icon-blue"><Gauge /></span><span>{ar ? "توافق الدور" : "Role match"}</span><strong>78<small>%</small></strong><em>+8%</em></div><div className="career-summary-card"><span className="summary-icon summary-icon-violet"><Zap /></span><span>{copy.demand}</span><strong>92<small>/100</small></strong><em>+32%</em></div></div>
          </div>

          <div className="career-analysis-grid">
            <section className="career-data-card career-skills-card">
              <div className="career-card-heading"><div><span className="career-card-icon"><Target /></span><span><strong>{copy.analysis}</strong><small>{copy.compare}</small></span></div><span className="career-gap-pill"><i />{copy.gap}</span></div>
              <div className="career-skill-legend"><span><i className="legend-current" />{copy.current}</span><span><i className="legend-required" />{copy.required}</span><span className="legend-status"><i className="legend-strong" />{copy.strong}<i className="legend-developing" />{copy.developing}</span></div>
              <div className="career-skill-rows">{skills.map((skill, index) => <div className="career-skill-row" key={copy.skills[index]}><div className="career-skill-label"><span>{copy.skills[index]}</span><strong>{skill.current}<small>%</small></strong></div><div className={`career-skill-track is-${skill.status}`} dir="ltr" role="img" aria-label={`${copy.skills[index]}: ${skill.current}% current, ${skill.target}% market requirement`}><span className="career-skill-fill" style={{ width: `${skill.current}%` }} /><i className="career-skill-target" style={{ left: `${skill.target}%` }} /></div></div>)}</div>
            </section>
            <section className="career-data-card career-market-card">
              <div className="career-card-heading"><div><span className="career-card-icon market-icon"><TrendingUp /></span><span><strong>{copy.market}</strong><small>{copy.role}</small></span></div><span className="career-more-button" aria-hidden="true"><ArrowRight /></span></div>
              <div className="market-index"><div><span>{copy.demandLabel}</span><strong>92<small>/100</small></strong></div><div className="market-index-meter" role="progressbar" aria-label={copy.demandLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={92}><i /></div><span className="market-index-trend"><TrendingUp />+32% {copy.demandUp}</span></div>
              <div className="market-trends-title">{copy.trending}</div>
              <div className="market-trends">{copy.trendSkills.map((skill, index) => <div className="market-trend-row" key={skill}><span className={`market-trend-rank rank-${index + 1}`}>0{index + 1}</span><span>{skill}</span><strong>+{[38, 24, 19][index]}%</strong><i style={{ width: `${[92, 68, 52][index]}%` }} /></div>)}</div>
              <div className="market-source-note"><span><CircleCheck /></span>{ar ? "مبني على متطلبات أدوار حديثة" : "Based on current role requirements"}</div>
            </section>
          </div>

          <div className="career-bottom-grid">
            <section className="career-data-card career-roadmap-card">
              <div className="career-card-heading"><div><span className="career-card-icon roadmap-icon"><GraduationCap /></span><span><strong>{copy.roadmap}</strong><small>{copy.roadmapSub}</small></span></div><span className="career-text-action" aria-hidden="true">{copy.viewRoadmap}<ArrowRight /></span></div>
              <div className="career-roadmap-line" aria-label={copy.roadmapSub}>{copy.milestones.map((milestone, index) => <div className={`career-roadmap-step ${index < 3 ? "is-complete" : index === 3 ? "is-current" : "is-upcoming"}`} key={milestone}><span className="roadmap-node">{index < 3 ? <Check /> : index === 3 ? <Code2 /> : <span>{index + 1}</span>}</span><div><strong>{milestone}</strong><small>{index < 3 ? copy.done : index === 3 ? copy.inProgress : copy.next}</small></div></div>)}</div>
            </section>
            <section className="career-data-card career-growth-card">
              <div className="career-card-heading"><div><span className="career-card-icon growth-icon"><TrendingUp /></span><span><strong>{copy.growth}</strong><small>{copy.growthSub}</small></span></div><div className="career-period-switch" role="group" aria-label={ar ? "الفترة الزمنية" : "Chart period"}><button type="button" aria-pressed={period === "30d"} onClick={() => setPeriod("30d")}>{copy.last30}</button><button type="button" aria-pressed={period === "90d"} onClick={() => setPeriod("90d")}>{copy.last90}</button></div></div>
              <div className="career-growth-chart-wrap"><div className="career-growth-stat"><strong>{values[values.length - 1]}<small>%</small></strong><span><TrendingUp />+{period === "90d" ? "17" : "8"} {copy.up}</span></div><svg className="career-growth-chart" viewBox="0 0 290 110" role="img" aria-label={`${copy.growthSub}: ${values.join(", ")}%`}><defs><linearGradient id="career-growth-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#4f82f4" stopOpacity=".2" /><stop offset="100%" stopColor="#4f82f4" stopOpacity="0" /></linearGradient></defs><path className="career-chart-area" d={`M ${chartPoints.replaceAll(" ", " L ")} L 288,108 L 18,108 Z`} /><polyline className="career-chart-line" points={chartPoints} /><circle className="career-chart-dot" cx="288" cy={92 - (values[5] - 55) * 2} r="4" /></svg></div>
              <div className="career-chart-months">{copy.chartMonths.map((month) => <span key={month}>{month}</span>)}</div>
            </section>
          </div>

          <div className="career-gamification-strip"><div className="career-gamification-title"><span className="gamification-crown"><Crown /></span><span><strong>{copy.game}</strong><small>{copy.levelLabel}</small></span></div><div className="career-gamification-stat"><span className="gamification-medal"><Medal /></span><span>{copy.level}<strong>08</strong></span></div><div className="career-gamification-stat"><span className="gamification-xp"><Zap /></span><span>{copy.xp}<strong>2,450</strong></span></div><div className="career-gamification-stat"><span className="gamification-flame"><Flame /></span><span>{copy.streak}<strong>12 {copy.days}</strong></span></div><div className="career-gamification-rank"><Trophy /><strong>{copy.leaderboard}</strong><small>{ar ? "الترتيب الأسبوعي" : "weekly leaderboard"}</small></div></div>
        </div>
      </div>
    </div>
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
