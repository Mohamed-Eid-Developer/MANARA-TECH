"use client"

import { useEffect, useRef } from "react"
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Check,
  ClipboardCheck,
  GitCompareArrows,
  Map,
  Sparkles,
  Upload,
} from "lucide-react"
import type { Language } from "./types"

const copy = {
  en: {
    kicker: "YOUR NEXT CHAPTER, MADE CLEAR",
    title: "How It Works",
    lead: "A few thoughtful steps turn your experience into a career plan you can actually follow.",
    steps: [
      { title: "Upload your CV", text: "Share your CV and MANARA TECH will map the skills and experience you already bring.", preview: "resume" },
      { title: "Choose your career path", text: "Select a career track and experience level to set a clear, personal destination.", preview: "path" },
      { title: "Take your skill assessment", text: "Get a personalized assessment that checks what you know—not just what your CV says.", preview: "assessment" },
      { title: "Discover your career insights", text: "Explore a detailed dashboard of your strengths, skill proficiency, and career readiness.", preview: "dashboard" },
      { title: "Explore your skill gaps", text: "See how your current skills compare with role requirements and relevant market expectations.", preview: "gaps" },
      { title: "Follow your personalized roadmap", text: "Build momentum with a structured plan of learning topics, projects, resources, and milestones.", preview: "roadmap" },
    ],
    resumeLabel: "YOUR CV", resumeName: "Maya_Karim_CV.pdf", resumeMeta: "PDF · 2.4 MB", uploaded: "Skills extracted", experience: "4 years experience",
    targetRole: "Target career", level: "Experience level", roleName: "Product designer", levelName: "Intermediate", selected: "Selected for you",
    questionLabel: "QUESTION 08 OF 20", question: "Which research method best uncovers an unmet user need?", options: ["A. Competitor audit", "B. Contextual interview", "C. Preference poll"], nextQuestion: "Personalized to your goals",
    readiness: "Career readiness", strengths: "Your strongest skills", insightSkills: ["User research", "Prototyping", "Communication"], ready: "Ready to grow", match: "Role match",
    current: "Your skills", market: "Role requirements", gapSkills: ["Design systems", "Data storytelling", "Accessibility"], develop: "Skills to strengthen",
    roadmapLabel: "YOUR NEXT 5 WEEKS", milestones: ["Design systems foundations", "Build a portfolio project", "Share your work for feedback"], resources: "3 curated resources", milestone: "Milestone 01",
  },
  ar: {
    kicker: "فصلك المهني القادم، بخطوات أوضح",
    title: "كيف تعمل MANARA TECH؟",
    lead: "خطوات بسيطة تحوّل خبراتك إلى خطة مهنية واضحة يمكنك اتباعها.",
    steps: [
      { title: "ارفع سيرتك الذاتية", text: "أضف سيرتك الذاتية لتستخرج MANARA TECH المهارات والخبرات التي تمتلكها بالفعل.", preview: "resume" },
      { title: "اختر مسارك المهني", text: "حدد المسار المهني ومستوى خبرتك لتبدأ بهدف يناسبك.", preview: "path" },
      { title: "أكمل تقييم مهاراتك", text: "أجب عن تقييم مخصص يقيس معرفتك الفعلية، وليس ما ورد في سيرتك فقط.", preview: "assessment" },
      { title: "اكتشف رؤيتك المهنية", text: "استكشف لوحة مفصلة تعرض نقاط قوتك ومستوى مهاراتك وجاهزيتك المهنية.", preview: "dashboard" },
      { title: "اكتشف فجوات مهاراتك", text: "قارن مهاراتك الحالية بمتطلبات الدور وتوقعات سوق العمل ذات الصلة.", preview: "gaps" },
      { title: "اتبع خارطة تعلمك الشخصية", text: "تابع خطة منظمة تضم موضوعات التعلم ومشاريع عملية وموارد ومحطات إنجاز.", preview: "roadmap" },
    ],
    resumeLabel: "سيرتك الذاتية", resumeName: "Omar_Karim_CV.pdf", resumeMeta: "PDF · ٢٫٤ MB", uploaded: "تم استخراج المهارات", experience: "٤ سنوات من الخبرة",
    targetRole: "المسار المستهدف", level: "مستوى الخبرة", roleName: "مصمم منتجات", levelName: "متوسط", selected: "اختيارك الحالي",
    questionLabel: "السؤال ٨ من ٢٠", question: "أي أسلوب بحث يكشف حاجة غير ملباة لدى المستخدم؟", options: ["أ. تحليل المنافسين", "ب. مقابلة في سياق الاستخدام", "ج. استطلاع التفضيلات"], nextQuestion: "مخصص لأهدافك",
    readiness: "الجاهزية المهنية", strengths: "أقوى مهاراتك", insightSkills: ["أبحاث المستخدمين", "النمذجة الأولية", "التواصل"], ready: "جاهز للتطور", match: "التوافق مع الدور",
    current: "مهاراتك", market: "متطلبات الدور", gapSkills: ["أنظمة التصميم", "سرد البيانات", "إمكانية الوصول"], develop: "مهارات للتطوير",
    roadmapLabel: "أسابيعك الخمسة القادمة", milestones: ["أساسيات أنظمة التصميم", "إنجاز مشروع لمعرض أعمالك", "شارك عملك للحصول على ملاحظات"], resources: "٣ موارد مختارة", milestone: "المحطة ٠١",
  },
}

const stepIcons = [Upload, BriefcaseBusiness, ClipboardCheck, ChartNoAxesCombined, GitCompareArrows, Map] as const

type PreviewKind = "resume" | "path" | "assessment" | "dashboard" | "gaps" | "roadmap"

export function HowItWorksSection({ lang }: { lang: Language }) {
  const t = copy[lang]
  const stepsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timeline = stepsRef.current
    if (!timeline) return

    const steps = Array.from(timeline.querySelectorAll<HTMLElement>(".how-step"))
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    if (reducedMotion) {
      steps.forEach((step) => step.classList.add("is-visible"))
      return
    }

    let frame = 0
    const revealVisibleSteps = () => {
      frame = 0
      steps.forEach((step) => {
        const bounds = step.getBoundingClientRect()
        if (bounds.top < window.innerHeight * 0.9 && bounds.bottom > 0) step.classList.add("is-visible")
      })
    }
    const scheduleReveal = () => {
      if (!frame) frame = window.requestAnimationFrame(revealVisibleSteps)
    }

    revealVisibleSteps()
    window.addEventListener("scroll", scheduleReveal, { passive: true })
    window.addEventListener("resize", scheduleReveal)

    return () => {
      window.removeEventListener("scroll", scheduleReveal)
      window.removeEventListener("resize", scheduleReveal)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className="public-section how-it-works-section" id="how-it-works" aria-labelledby="how-it-works-title">
      <div className="section-heading">
        <span className="section-kicker">{t.kicker}</span>
        <h2 id="how-it-works-title">{t.title}</h2>
        <p>{t.lead}</p>
      </div>

      <div className="how-steps" ref={stepsRef}>
        {t.steps.map((step, index) => {
          const Icon = stepIcons[index]
          return (
            <article className="how-step" key={step.title}>
              <span className={`how-step-marker how-step-marker-${index}`} aria-hidden="true"><span>0{index + 1}</span></span>
              <div className="how-step-copy">
                <div className={`how-step-icon how-step-icon-${index}`}><Icon size={18} aria-hidden="true" /></div>
                <span className="how-step-label">{lang === "ar" ? `الخطوة ٠${index + 1}` : `STEP 0${index + 1}`}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
              <StepPreview kind={step.preview as PreviewKind} lang={lang} />
            </article>
          )
        })}
      </div>
    </section>
  )
}

function StepPreview({ kind, lang }: { kind: PreviewKind; lang: Language }) {
  const t = copy[lang]
  const ar = lang === "ar"

  if (kind === "resume") {
    return (
      <div className="how-step-visual" aria-hidden="true">
        <div className="how-preview-surface upload-preview">
          <div className="upload-preview-icon"><Upload size={19} /></div>
          <div className="upload-preview-copy"><span>{t.resumeLabel}</span><strong>{t.resumeName}</strong><small>{t.resumeMeta}</small></div>
          <span className="upload-check"><Check size={14} /></span>
          <div className="upload-preview-footer"><span><BadgeCheck size={13} />{t.uploaded}</span><span>{t.experience}</span></div>
        </div>
      </div>
    )
  }

  if (kind === "path") {
    return (
      <div className="how-step-visual" aria-hidden="true">
        <div className="how-preview-surface path-preview">
          <div className="path-preview-heading"><span className="path-preview-avatar">{ar ? "O" : "M"}</span><span><small>{t.selected}</small><strong>{t.targetRole}</strong></span><Sparkles size={16} /></div>
          <div className="path-preview-choice"><span className="path-choice-icon"><BriefcaseBusiness size={16} /></span><span><small>{t.targetRole}</small><strong>{t.roleName}</strong></span><Check size={15} /></div>
          <div className="path-preview-choice"><span className="path-choice-icon path-choice-icon-green"><ChartNoAxesCombined size={16} /></span><span><small>{t.level}</small><strong>{t.levelName}</strong></span><Check size={15} /></div>
        </div>
      </div>
    )
  }

  if (kind === "assessment") {
    return (
      <div className="how-step-visual" aria-hidden="true">
        <div className="how-preview-surface assessment-preview">
          <div className="assessment-preview-top"><span>{t.questionLabel}</span><span><i /> <i /> <i /> <i /> <i /></span></div>
          <strong>{t.question}</strong>
          <div className="assessment-options">{t.options.map((option, index) => <span className={index === 1 ? "is-selected" : ""} key={option}>{option}{index === 1 && <Check size={13} />}</span>)}</div>
          <div className="assessment-preview-footer"><span><Sparkles size={13} />{t.nextQuestion}</span><ArrowRight size={15} /></div>
        </div>
      </div>
    )
  }

  if (kind === "dashboard") {
    return (
      <div className="how-step-visual" aria-hidden="true">
        <div className="how-preview-surface dashboard-preview">
          <div className="dashboard-preview-main"><span>{t.readiness}</span><strong>78<small>%</small></strong><div className="dashboard-progress"><i /></div><small>{t.ready}</small></div>
          <div className="dashboard-preview-skills"><span>{t.strengths}</span>{t.insightSkills.map((skill, index) => <div className="dashboard-skill" key={skill}><i className={`skill-dot skill-dot-${index}`} />{skill}<b>{[92, 86, 81][index]}%</b></div>)}</div>
          <span className="dashboard-match"><ChartNoAxesCombined size={13} />{t.match} <strong>+12%</strong></span>
        </div>
      </div>
    )
  }

  if (kind === "gaps") {
    return (
      <div className="how-step-visual" aria-hidden="true">
        <div className="how-preview-surface gaps-preview">
          <div className="gaps-preview-heading"><span>{t.current}</span><span>{t.market}</span></div>
          {t.gapSkills.map((skill, index) => <div className="gap-row" key={skill}><span>{skill}</span><div className="gap-bars"><i style={{ width: `${[55, 42, 68][index]}%` }} /><b style={{ width: `${[90, 82, 94][index]}%` }} /></div><small>{["-35", "-40", "-26"][index]}</small></div>)}
          <div className="gap-preview-footer"><span><i />{t.develop}</span><span>{ar ? "مقارنة بمتطلبات السوق" : "Compared with market needs"}</span></div>
        </div>
      </div>
    )
  }

  return (
    <div className="how-step-visual" aria-hidden="true">
      <div className="how-preview-surface roadmap-preview">
        <div className="roadmap-preview-header"><span className="roadmap-preview-icon"><Map size={15} /></span><span><small>{t.roadmapLabel}</small><strong>{ar ? "مصممة حول هدفك" : "Built around your goal"}</strong></span><span className="roadmap-resource-count">{t.resources}</span></div>
        <div className="roadmap-progress-track"><i /></div>
        {t.milestones.map((milestone, index) => <div className={`roadmap-preview-item roadmap-preview-item-${index}`} key={milestone}><span>{index === 0 ? <Check size={11} /> : `0${index + 1}`}</span><span><small>{index === 0 ? t.milestone : ar ? `المحطة ٠${index + 1}` : `MILESTONE 0${index + 1}`}</small><strong>{milestone}</strong></span></div>)}
      </div>
    </div>
  )
}
