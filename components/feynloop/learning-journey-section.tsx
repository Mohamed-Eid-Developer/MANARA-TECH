"use client"

import Image from "next/image"
import { ArrowDown, ArrowRight, BarChart3, BookOpenCheck, BrainCircuit, Check, Compass } from "lucide-react"
import type { Language, Section } from "./types"
import { CareerDashboardPreview } from "./landing-experience"

type Journey = Extract<Section, "discover" | "analyze">

const journeyCopy = {
  en: {
    kicker: "A CLEAR PATH, STEP BY STEP",
    title: "Your Learning Journey",
    lead: "Start with curiosity or a career goal. MANARA TECH connects each choice to a practical next step and a clearer view of your progress.",
    learnTitle: "How You Learn",
    learnLead: "Find your starting point, understand what to build, then move through focused learning and hands-on practice.",
    steps: [
      { title: "Choose a starting point", text: "Explore career options or bring a role you have in mind.", icon: Compass },
      { title: "See what to build", text: "Understand your strengths and the skills to develop next.", icon: BrainCircuit },
      { title: "Learn by doing", text: "Follow your roadmap with lessons, challenges, and projects.", icon: BookOpenCheck },
      { title: "Review your growth", text: "Track milestones and see how your skills develop over time.", icon: BarChart3 },
    ],
    pathsTitle: "Two ways to get started",
    pathsLead: "Choose the path that fits where you are today.",
    discoverLabel: "FOR THE CURIOUS",
    discoverTitle: "Discover My Path",
    discoverText: "Explore career options through a short assessment, role recommendations, mini challenges, and a personalized learning roadmap.",
    discoverPoints: ["A strengths and interests assessment", "Career recommendations to explore", "Mini challenges and a learning roadmap"],
    discoverCta: "Explore careers",
    discoverVisual: "Find a role that fits",
    discoverAlt: "A learner exploring career options in a modern technology workspace",
    analyzeLabel: "FOR THE FOCUSED",
    analyzeTitle: "Analyze My Career",
    analyzeText: "Compare your CV and skills with a target role, uncover skill gaps, and turn them into a focused improvement plan.",
    analyzePoints: ["Compare skills with role requirements", "Understand strengths and skill gaps", "Get a clear improvement plan"],
    analyzeCta: "Analyze my skills",
    analyzeVisual: "See what to learn next",
    analyzeAlt: "A professional reviewing her career profile and skills on a laptop",
    footnote: "You can begin with a question or a goal—and choose another direction as your plans evolve.",
    bridge: "Learn · practice · reflect · keep moving",
    growTitle: "How You Grow",
    growLead: "See your learning roadmap, skill development, completed milestones, and achievements come together in one clear view.",
  },
  ar: {
    kicker: "مسار واضح، خطوة بعد أخرى",
    title: "رحلة تعلمك",
    lead: "ابدأ بفضولك أو بهدف مهني. تربط MANARA TECH كل اختيار بخطوة عملية تالية ورؤية أوضح لتقدمك.",
    learnTitle: "كيف تتعلم",
    learnLead: "حدد نقطة البداية، واكتشف ما تحتاج إلى تطويره، ثم تابع التعلم المركز والتدريب العملي.",
    steps: [
      { title: "اختر نقطة البداية", text: "استكشف المهن أو حدد دوراً تطمح إليه.", icon: Compass },
      { title: "اكتشف ما تحتاج إليه", text: "تعرّف على نقاط قوتك والمهارات التي يمكنك تطويرها تالياً.", icon: BrainCircuit },
      { title: "تعلّم بالتطبيق", text: "اتبع خارطتك عبر الدروس والتحديات والمشاريع.", icon: BookOpenCheck },
      { title: "راجع تقدمك", text: "تابع محطاتك ولاحظ تطور مهاراتك مع الوقت.", icon: BarChart3 },
    ],
    pathsTitle: "طريقتان للبدء",
    pathsLead: "اختر المسار الأنسب لخطوتك الحالية.",
    discoverLabel: "لمن يبحث عن اتجاه",
    discoverTitle: "اكتشف مسارك",
    discoverText: "استكشف الخيارات المهنية عبر تقييم قصير وتوصيات للأدوار وتحديات مصغرة وخارطة تعلم شخصية.",
    discoverPoints: ["تقييم لنقاط القوة والاهتمامات", "توصيات مهنية للاستكشاف", "تحديات مصغرة وخارطة تعلم"],
    discoverCta: "استكشف المهن",
    discoverVisual: "اكتشف مهنة تناسبك",
    discoverAlt: "شخص يستكشف مسارات مهنية في مساحة تقنية حديثة",
    analyzeLabel: "لمن لديه هدف",
    analyzeTitle: "حلّل مسارك المهني",
    analyzeText: "قارن سيرتك ومهاراتك بمتطلبات دور مستهدف، واكتشف الفجوات، وحوّلها إلى خطة تطوير مركزة.",
    analyzePoints: ["مقارنة المهارات بمتطلبات الدور", "فهم نقاط القوة والفجوات", "خطة تطوير واضحة"],
    analyzeCta: "حلّل مهاراتي",
    analyzeVisual: "تعرّف على خطوتك التعليمية التالية",
    analyzeAlt: "شخص يراجع سيرته الذاتية ومهاراته على حاسوب محمول",
    footnote: "ابدأ بسؤال أو بهدف، واختر اتجاهاً آخر عندما تتغير خططك.",
    bridge: "تعلّم · تدرّب · راجع · واصل التقدم",
    growTitle: "كيف تنمين مهاراتك",
    growLead: "تابع خارطة تعلمك وتطور مهاراتك ومحطاتك المكتملة وإنجازاتك في لوحة واحدة واضحة.",
  },
}

export function LearningJourneySection({ lang, onStartJourney }: { lang: Language; onStartJourney: (journey: Journey) => void }) {
  const t = journeyCopy[lang]
  const journeys = [
    { id: "discover" as const, label: t.discoverLabel, title: t.discoverTitle, text: t.discoverText, points: t.discoverPoints, cta: t.discoverCta, visual: t.discoverVisual, alt: t.discoverAlt },
    { id: "analyze" as const, label: t.analyzeLabel, title: t.analyzeTitle, text: t.analyzeText, points: t.analyzePoints, cta: t.analyzeCta, visual: t.analyzeVisual, alt: t.analyzeAlt },
  ]

  return (
    <section className="public-section learning-journey-section" id="your-learning-journey" aria-labelledby="learning-journey-title">
      <div className="section-heading">
        <span className="section-kicker">{t.kicker}</span>
        <h2 id="learning-journey-title">{t.title}</h2>
        <p>{t.lead}</p>
      </div>

      <section className="learning-part" aria-labelledby="learning-how-title">
        <div className="learning-part-heading">
          <div><span className="section-kicker">01 · {lang === "ar" ? "التعلّم" : "THE LEARNING"}</span><h3 id="learning-how-title">{t.learnTitle}</h3></div>
          <p>{t.learnLead}</p>
        </div>
        <div className="process-flow learning-process-flow" aria-label={t.learnTitle}>
          {t.steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div className="process-step-wrap" key={step.title}>
                <article className="process-step">
                  <span className={`process-icon process-icon-${index}`}><Icon size={19} aria-hidden="true" /></span>
                  <span className="process-number">0{index + 1}</span>
                  <h4>{step.title}</h4>
                  <p>{step.text}</p>
                </article>
                {index < t.steps.length - 1 && <span className="flow-arrow" aria-hidden="true"><ArrowRight size={15} /></span>}
              </div>
            )
          })}
        </div>
        <div className="learning-path-group" id="choose-path">
          <div className="learning-path-intro"><h4>{t.pathsTitle}</h4><p>{t.pathsLead}</p></div>
          <div className="path-choice-grid learning-path-grid">
            {journeys.map((journey) => (
              <article className={`path-choice-card ${journey.id}-choice`} key={journey.id}>
                <div className={`choice-visual choice-visual-${journey.id}`}>
                  <Image src={journey.id === "discover" ? "/discover-career-photo.png" : "/analyze-career-photo.png"} alt={journey.alt} fill sizes="(max-width: 540px) 90vw, (max-width: 1050px) 43vw, 500px" className="choice-photo" />
                  <span className="choice-photo-shade" />
                  <span className="choice-visual-note">{journey.visual}</span>
                </div>
                <div className="choice-content">
                  <span className="choice-label"><span />{journey.label}</span>
                  <h4>{journey.title}</h4>
                  <p>{journey.text}</p>
                  <ul>{journey.points.map((point) => <li key={point}><span><Check size={12} /></span>{point}</li>)}</ul>
                  <button className={`choice-cta choice-cta-${journey.id}`} type="button" onClick={() => onStartJourney(journey.id)}>{journey.cta}<ArrowRight size={16} /></button>
                </div>
              </article>
            ))}
          </div>
          <p className="choose-footnote">{t.footnote}</p>
        </div>
      </section>

      <div className="learning-continuity" aria-hidden="true"><span className="learning-continuity-mark"><ArrowDown size={15} /></span><span>{t.bridge}</span></div>

      <section className="learning-grow-part" id="journey-preview" aria-labelledby="learning-grow-title">
        <div className="learning-part-heading learning-grow-heading">
          <div><span className="section-kicker">02 · {lang === "ar" ? "التطور" : "YOUR PROGRESS"}</span><h3 id="learning-grow-title">{t.growTitle}</h3></div>
          <p>{t.growLead}</p>
        </div>
        <div className="learning-dashboard" id="progress-journey"><CareerDashboardPreview lang={lang} /></div>
      </section>
    </section>
  )
}
