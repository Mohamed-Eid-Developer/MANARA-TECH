"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
import {
  ArrowDown, ArrowRight, ArrowUpRight, BarChart3, BookOpenCheck,
  BrainCircuit, Check, Compass, Globe2, Lightbulb, Menu,
  SearchCheck, Sparkles, Target, Trophy, X,
} from "lucide-react"
import type { Language, Section } from "./types"
import { LandingExperience } from "./landing-experience"

type Journey = Extract<Section, "discover" | "analyze">

const copy = {
  en: {
    navHome: "Home", navHow: "How it works", navPaths: "Choose your path", navBenefits: "Benefits", navPreview: "Platform", navChallenge: "Challenge", navGrowth: "Growth", navOpen: "Open menu", navClose: "Close menu", start: "Start your journey", language: "Switch language to Arabic", languageLabel: "العربية",
    eyebrow: "CAREER CLARITY, BUILT AROUND YOU", heroTitle: "Your next chapter starts with a clearer path.", heroLead: "FeynLoop helps you discover a career that fits—or build the skills for the one you already want.", heroBody: "Turn the guesswork of career growth into small, confident steps shaped by real-world role requirements.", heroCta: "Start Your Journey", howCta: "See how it works", proof: "A thoughtful place to explore what’s next", marketTitle: "Built around real market skills", marketText: "Know what roles ask for, then focus your learning where it matters.", heroNote: "Small steps. Real momentum.", heroNoteSub: "A career journey that moves at your pace.", scroll: "Scroll to explore", ticker1: "Discover your direction", ticker2: "Build useful skills", ticker3: "Show what you can do",
    howEyebrow: "A CLEARER WAY FORWARD", howTitle: "From wondering to moving forward.", howLead: "A guided journey that meets you where you are—and helps you take the next step with purpose.", direction: "Discover your direction", directionText: "Explore roles that fit your strengths and interests.", skills: "Understand your skills", skillsText: "See the abilities you already bring.", gaps: "Identify your gaps", gapsText: "Compare your profile with real role requirements.", learn: "Learn & practice", learnText: "Follow a focused roadmap and try hands-on challenges.", prove: "Prove your skills", proveText: "Collect projects and milestones that show your growth.", track: "Track your progress", trackText: "Celebrate steady progress and keep your momentum.",
    unsureLabel: "STARTING WITH CURIOSITY", unsureTitle: "Not sure which career is right for you?", unsureText: "Explore your strengths, try a mini challenge, and see career paths you can grow into.", unsureSteps: ["Answer a short assessment", "Explore matched careers", "Get a learning roadmap"],
    goalLabel: "STARTING WITH A GOAL", goalTitle: "Already know where you want to go?", goalText: "Compare your CV with role requirements, discover skill gaps, and turn them into a practical plan.", goalSteps: ["Add your CV and target role", "See your skill gaps", "Follow your improvement plan"],
    pathEyebrow: "TWO WAYS TO FIND YOUR NEXT STEP", pathTitle: "Choose the journey that feels right.", pathLead: "Start with a question, or start with a goal. We’ll help you make a plan either way.", discoverLabel: "FOR THE CURIOUS", discoverTitle: "Discover My Path", discoverText: "Not sure which career suits you? Take a thoughtful assessment, explore recommended roles, try mini challenges, and receive a personalized learning roadmap.", discoverPoints: ["A short strengths and interests assessment", "Career recommendations to explore", "Mini challenges and a personalized roadmap"], discoverCta: "Explore careers", analyzeLabel: "FOR THE FOCUSED", analyzeTitle: "Analyze My Career", analyzeText: "Already have a target career? Add your CV, compare your skills with current role requirements, uncover gaps, and get a personalized improvement plan.", analyzePoints: ["Compare your skills with job requirements", "Understand strengths and areas to build", "Get a clear, actionable improvement plan"], analyzeCta: "Analyze my skills", discoverVisual: "Find a role that fits", analyzeVisual: "See what to learn next", howMany: "A simple path, shaped around you", footnote: "No pressure to have it all figured out. Just a good place to begin.", benefitsEyebrow: "A BETTER WAY TO GROW", benefitsTitle: "What you gain with FeynLoop", benefitsLead: "Make your next move with more confidence, clearer priorities, and proof of what you can do.", benefits: [{ title: "Career clarity", text: "See which directions fit your interests, strengths, and ambitions." }, { title: "Market awareness", text: "Focus on the skills employers actually ask for in your target role." }, { title: "Personalized learning", text: "Follow a roadmap shaped around the skills you want to build next." }, { title: "Practical experience", text: "Learn by making projects and tackling hands-on challenges." }, { title: "Skill validation", text: "Check your progress and see your strengths take shape over time." }, { title: "Momentum that lasts", text: "Keep showing up with small wins, streaks, and meaningful milestones." }],
  },
  ar: {
    navHome: "الرئيسية", navHow: "كيف تعمل المنصة", navPaths: "اختاري مسارك", navBenefits: "الفوائد", navPreview: "المنصة", navChallenge: "تحدي", navGrowth: "تقدمك", navOpen: "فتح القائمة", navClose: "إغلاق القائمة", start: "ابدئي رحلتك", language: "التبديل إلى الإنجليزية", languageLabel: "English",
    eyebrow: "وضوح مهني، مصمم حولك", heroTitle: "فصلك المهني القادم يبدأ بمسار أوضح.", heroLead: "تساعدك فين لوب على اكتشاف مهنة تناسبك، أو بناء المهارات للمهنة التي تطمحين إليها.", heroBody: "حوّلي حيرة التطور المهني إلى خطوات صغيرة وواثقة، مستندة إلى متطلبات الوظائف الواقعية.", heroCta: "ابدئي رحلتك", howCta: "اكتشفي كيف تعمل", proof: "مساحة هادئة لاستكشاف خطوتك القادمة", marketTitle: "مهارات مستمدة من سوق العمل", marketText: "تعرّفي على متطلبات المهن وركّزي تعلّمك حيث يصنع فرقاً.", heroNote: "خطوات صغيرة. أثر حقيقي.", heroNoteSub: "رحلة مهنية تسير بإيقاعك.", scroll: "تابعي لاستكشاف المزيد", ticker1: "اكتشفي اتجاهك", ticker2: "ابني مهارات مفيدة", ticker3: "أظهري ما تستطيعين", 
    howEyebrow: "طريق أوضح إلى الأمام", howTitle: "من التساؤل إلى التقدم.", howLead: "رحلة موجهة تبدأ من مكانك وتساعدك على اتخاذ الخطوة التالية بهدف واضح.", direction: "اكتشفي اتجاهك", directionText: "استكشفي أدواراً تناسب نقاط قوتك واهتماماتك.", skills: "افهمي مهاراتك", skillsText: "تعرّفي على القدرات التي تمتلكينها بالفعل.", gaps: "حددي الفجوات", gapsText: "قارني ملفك بمتطلبات الأدوار الواقعية.", learn: "تعلّمي وتدرّبي", learnText: "اتبعي خارطة مركزة وجرّبي تحديات عملية.", prove: "أثبتي مهاراتك", proveText: "اجمعي المشاريع والمحطات التي تُظهر تطورك.", track: "تابعي تقدمك", trackText: "احتفي بالتقدم المستمر وحافظي على حماسك.",
    unsureLabel: "ابدئي بالفضول", unsureTitle: "لست متأكدة من المسار المناسب؟", unsureText: "اكتشفي نقاط قوتك، وجربي تحدياً صغيراً، وتعرّفي على مسارات يمكنك التطور فيها.", unsureSteps: ["أجيبي عن تقييم قصير", "استكشفي المهن المقترحة", "احصلي على خارطة تعلم"],
    goalLabel: "ابدئي بهدف واضح", goalTitle: "تعرفين بالفعل إلى أين تريدين الوصول؟", goalText: "قارني سيرتك بمتطلبات الدور، واكتشفي فجوات المهارات، وحوليها إلى خطة عملية.", goalSteps: ["أضيفي سيرتك والدور المستهدف", "اكتشفي فجوات مهاراتك", "اتبعي خطة تطويرك"],
    pathEyebrow: "طريقتان للخطوة القادمة", pathTitle: "اختاري الرحلة الأقرب إليك.", pathLead: "ابدئي بسؤال أو بهدف. سنساعدك على وضع خطة في الحالتين.", discoverLabel: "للباحثات عن اتجاه", discoverTitle: "اكتشفي مساري", discoverText: "لست متأكدة من المهنة المناسبة؟ أجيبي عن تقييم مدروس، واستكشفي المهن المقترحة، وجربي تحديات قصيرة، واحصلي على خارطة تعلم شخصية.", discoverPoints: ["تقييم قصير لنقاط القوة والاهتمامات", "توصيات مهنية تستحق الاستكشاف", "تحديات مصغرة وخارطة تعلم شخصية"], discoverCta: "استكشفي المهن", analyzeLabel: "لمن لديها هدف", analyzeTitle: "حلّلي مساري المهني", analyzeText: "لديك مهنة مستهدفة؟ أضيفي سيرتك، وقارني مهاراتك بمتطلبات الدور الحالية، واكتشفي الفجوات، واحصلي على خطة تطوير شخصية.", analyzePoints: ["قارني مهاراتك بمتطلبات الوظائف", "افهمي نقاط القوة والمهارات التي تحتاجينها", "احصلي على خطة تطوير واضحة وقابلة للتطبيق"], analyzeCta: "حلّلي مهاراتي", discoverVisual: "اكتشفي مهنة تناسبك", analyzeVisual: "تعرّفي على خطوتك التعليمية التالية", howMany: "مسار بسيط، صُمم حولك", footnote: "لا داعي لأن تملكي كل الإجابات. هنا بداية جيدة.", benefitsEyebrow: "طريقة أفضل للتطور", benefitsTitle: "ماذا ستكسبين مع فين لوب؟", benefitsLead: "اتخذي خطوتك القادمة بثقة أكبر وأولويات أوضح ودليل ملموس على قدراتك.", benefits: [{ title: "وضوح مهني", text: "اكتشفي المسارات التي تناسب اهتماماتك ونقاط قوتك وطموحاتك." }, { title: "معرفة متطلبات السوق", text: "ركّزي على المهارات التي تطلبها الشركات فعلياً في مسارك المستهدف." }, { title: "تعلّم مخصص", text: "اتبعي خارطة تعلم مبنية حول المهارات التي ترغبين في تطويرها." }, { title: "خبرة عملية", text: "تعلّمي من خلال تنفيذ المشاريع وحل التحديات العملية." }, { title: "التحقق من المهارات", text: "اختبري تقدمك وشاهدي نقاط قوتك تنمو مع الوقت." }, { title: "استمرارية وحافز", text: "حافظي على تقدمك بانتصارات صغيرة وسلاسل تعلم ومحطات مهمة." }],
  },
}

const processIcons = [Compass, BrainCircuit, SearchCheck, BookOpenCheck, Trophy, BarChart3]
const benefitIcons = [Compass, Globe2, BookOpenCheck, BrainCircuit, SearchCheck, Sparkles]
const stepKeys = ["direction", "skills", "gaps", "learn", "prove", "track"] as const

export function PublicHome({ lang, onLanguageChange, onStartJourney }: { lang: Language; onLanguageChange: () => void; onStartJourney: (journey: Journey) => void }) {
  const ar = lang === "ar"
  const t = copy[lang]
  const [activeSection, setActiveSection] = useState("home")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const sections = ["home", "how-it-works", "choose-path", "benefits", "journey-preview", "learn-by-playing", "progress-journey"]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      const current = visible.filter((entry) => entry.boundingClientRect.top <= window.innerHeight * 0.45).at(-1) ?? visible[0]
      if (current) setActiveSection(current.target.id)
    }, { rootMargin: "-15% 0px -65% 0px", threshold: 0 })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const toggleLanguage = () => {
    onLanguageChange()
    const anchor = window.location.hash.slice(1)
    if (anchor) window.requestAnimationFrame(() => window.requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" })))
  }
  const journeys = [
    { id: "discover" as const, label: t.unsureLabel, title: t.unsureTitle, text: t.unsureText, steps: t.unsureSteps, visualClass: "journey-visual-discover" },
    { id: "analyze" as const, label: t.goalLabel, title: t.goalTitle, text: t.goalText, steps: t.goalSteps, visualClass: "journey-visual-analyze" },
  ]

  return (
    <div className="public-home" dir={ar ? "rtl" : "ltr"} lang={lang}>
      <header className="public-nav">
        <a href="#home" className="public-brand" aria-label="FeynLoop home" onClick={() => setMobileMenuOpen(false)}><span className="public-brand-mark" aria-hidden="true"><i /><i /><i /></span><span>feyn<span>loop</span></span></a>
        <button className="public-mobile-toggle" type="button" aria-label={mobileMenuOpen ? t.navClose : t.navOpen} aria-expanded={mobileMenuOpen} aria-controls="public-navigation" onClick={() => setMobileMenuOpen((open) => !open)}>{mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}</button>
        <nav id="public-navigation" className={`public-nav-links ${mobileMenuOpen ? "is-open" : ""}`} aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
          <a className={activeSection === "home" ? "is-active" : ""} aria-current={activeSection === "home" ? "location" : undefined} href="#home" onClick={() => setMobileMenuOpen(false)}>{t.navHome}</a>
          <a className={activeSection === "how-it-works" ? "is-active" : ""} aria-current={activeSection === "how-it-works" ? "location" : undefined} href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>{t.navHow}</a>
          <a className={activeSection === "choose-path" ? "is-active" : ""} aria-current={activeSection === "choose-path" ? "location" : undefined} href="#choose-path" onClick={() => setMobileMenuOpen(false)}>{t.navPaths}</a>
          <a className={activeSection === "benefits" ? "is-active" : ""} aria-current={activeSection === "benefits" ? "location" : undefined} href="#benefits" onClick={() => setMobileMenuOpen(false)}>{t.navBenefits}</a>
          <a className={activeSection === "journey-preview" ? "is-active" : ""} aria-current={activeSection === "journey-preview" ? "location" : undefined} href="#journey-preview" onClick={() => setMobileMenuOpen(false)}>{t.navPreview}</a>
          <a className={activeSection === "learn-by-playing" ? "is-active" : ""} aria-current={activeSection === "learn-by-playing" ? "location" : undefined} href="#learn-by-playing" onClick={() => setMobileMenuOpen(false)}>{t.navChallenge}</a>
          <a className={activeSection === "progress-journey" ? "is-active" : ""} aria-current={activeSection === "progress-journey" ? "location" : undefined} href="#progress-journey" onClick={() => setMobileMenuOpen(false)}>{t.navGrowth}</a>
        </nav>
        <div className="public-nav-actions"><button className="public-language" onClick={toggleLanguage} aria-label={t.language}><Globe2 size={16} /><span>{t.languageLabel}</span></button><a className="public-nav-cta" href="#choose-path" onClick={() => setMobileMenuOpen(false)}>{t.start}<ArrowUpRight size={15} /></a></div>
      </header>

      <main>
        <section className="public-hero" id="home">
          <div className="hero-copy">
            <span className="hero-eyebrow"><span className="eyebrow-dot" />{t.eyebrow}</span>
            <h1>{t.heroTitle}</h1>
            <p className="hero-lead">{t.heroLead}</p>
            <p className="hero-body">{t.heroBody}</p>
            <div className="hero-actions"><a className="hero-primary" href="#choose-path">{t.heroCta}<ArrowRight size={17} /></a><a className="hero-secondary" href="#how-it-works"><span className="play-mark"><ArrowDown size={14} /></span>{t.howCta}</a></div>
            <div className="hero-proof"><span className="proof-avatar-stack"><i>F</i><i>↗</i><i>+</i></span><span>{t.proof}</span></div>
          </div>
          <div className="hero-visual">
            <Image src="/feynloop-career-hero.png" alt={ar ? "متعلّمة تستكشف مسارها المهني في مساحة عمل مشرقة" : "A learner exploring her career path in a bright workspace"} fill priority sizes="(max-width: 800px) 100vw, 54vw" className="hero-photo" />
            <div className="hero-image-shade" />
            <div className="hero-note-card"><span className="hero-note-icon"><Sparkles size={16} /></span><span><strong>{t.heroNote}</strong><small>{t.heroNoteSub}</small></span></div>
            <div className="market-note"><span className="market-note-icon"><Target size={16} /></span><span><strong>{t.marketTitle}</strong><small>{t.marketText}</small></span></div>
            <span className="hero-image-index">01 <i /> 03</span>
          </div>
          <a href="#how-it-works" className="hero-scroll" aria-label={t.scroll}><span>{t.scroll}</span><ArrowDown size={14} /></a>
        </section>

        <section className="public-proof-strip" aria-label={t.howMany}><span>{t.howMany}</span><i /><span>{t.ticker1}</span><i /><span>{t.ticker2}</span><i /><span>{t.ticker3}</span></section>

        <section className="how-section public-section" id="how-it-works">
          <div className="section-heading"><span className="section-kicker">{t.howEyebrow}</span><h2>{t.howTitle}</h2><p>{t.howLead}</p></div>
          <div className="process-flow" aria-label={t.howTitle}>
            {stepKeys.map((key, index) => {
              const Icon = processIcons[index]
              return <div className="process-step-wrap" key={key}><article className="process-step"><span className={`process-icon process-icon-${index}`}><Icon size={20} /></span><span className="process-number">0{index + 1}</span><h3>{t[key]}</h3><p>{t[`${key}Text` as `${typeof key}Text`]}</p></article>{index < stepKeys.length - 1 && <span className="flow-arrow" aria-hidden="true"><ArrowRight size={16} /></span>}</div>
            })}
          </div>
          <div className="journey-explainer-grid">{journeys.map((journey) => <article className={`journey-explainer ${journey.visualClass}`} key={journey.id}><div className="journey-explainer-copy"><span className="journey-label">{journey.label}</span><h3>{journey.title}</h3><p>{journey.text}</p><div className="journey-mini-steps">{journey.steps.map((step, stepIndex) => <span key={step}><i>{stepIndex + 1}</i>{step}{stepIndex < journey.steps.length - 1 && <ArrowRight size={12} />}</span>)}</div><button className="journey-link" onClick={() => onStartJourney(journey.id)}>{journey.id === "discover" ? t.discoverCta : t.analyzeCta}<ArrowRight size={15} /></button></div><div className="journey-visual"><Image src={journey.id === "discover" ? "/discover-career-photo.png" : "/analyze-career-photo.png"} alt={journey.id === "discover" ? (ar ? "متعلّمة تستكشف مساراتها المهنية في مساحة تقنية حديثة" : "A learner exploring career options in a modern technology workspace") : (ar ? "محترفة تراجع سيرتها الذاتية ومهاراتها على حاسوب محمول" : "A professional reviewing her career profile and skills on a laptop")} fill sizes="(max-width: 540px) 90px, (max-width: 1050px) 120px, 142px" className="journey-visual-photo" /><span className="journey-visual-orbit orbit-one" /><span className="journey-visual-orbit orbit-two" /><span className="journey-visual-caption">{journey.id === "discover" ? t.discoverVisual : t.analyzeVisual}</span><span className="journey-spark journey-spark-one"><Sparkles size={13} /></span><span className="journey-spark journey-spark-two"><Check size={13} /></span></div></article>)}</div>
        </section>

        <section className="choose-section public-section" id="choose-path">
          <div className="section-heading"><span className="section-kicker">{t.pathEyebrow}</span><h2>{t.pathTitle}</h2><p>{t.pathLead}</p></div>
          <div className="path-choice-grid">
            <article className="path-choice-card discover-choice"><div className="choice-visual choice-visual-discover"><Image src="/discover-career-photo.png" alt={ar ? "متعلّمة تستكشف مساراتها المهنية في مساحة تقنية حديثة" : "A young professional exploring career options in a modern technology workspace"} fill sizes="(max-width: 540px) 90vw, (max-width: 1050px) 43vw, 500px" className="choice-photo" /><span className="choice-photo-shade" /><span className="choice-visual-note">{t.discoverVisual}</span></div><div className="choice-content"><span className="choice-label"><span />{t.discoverLabel}</span><h3>{t.discoverTitle}</h3><p>{t.discoverText}</p><ul>{t.discoverPoints.map((point) => <li key={point}><span><Check size={12} /></span>{point}</li>)}</ul><button className="choice-cta choice-cta-discover" onClick={() => onStartJourney("discover")}>{t.discoverCta}<ArrowRight size={16} /></button></div></article>
            <article className="path-choice-card analyze-choice"><div className="choice-visual choice-visual-analyze"><Image src="/analyze-career-photo.png" alt={ar ? "محترفة تراجع سيرتها الذاتية ومهاراتها بجانب حاسوب محمول" : "A professional reviewing her resume and skills beside a laptop"} fill sizes="(max-width: 540px) 90vw, (max-width: 1050px) 43vw, 500px" className="choice-photo" /><span className="choice-photo-shade" /><span className="choice-visual-note">{t.analyzeVisual}</span></div><div className="choice-content"><span className="choice-label"><span />{t.analyzeLabel}</span><h3>{t.analyzeTitle}</h3><p>{t.analyzeText}</p><ul>{t.analyzePoints.map((point) => <li key={point}><span><Check size={12} /></span>{point}</li>)}</ul><button className="choice-cta choice-cta-analyze" onClick={() => onStartJourney("analyze")}>{t.analyzeCta}<ArrowRight size={16} /></button></div></article>
          </div>
          <p className="choose-footnote"><Lightbulb size={15} />{t.footnote}</p>
        </section>

        <section className="benefits-section public-section" id="benefits">
          <div className="section-heading"><span className="section-kicker">{t.benefitsEyebrow}</span><h2>{t.benefitsTitle}</h2><p>{t.benefitsLead}</p></div>
          <div className="benefit-grid">
            {t.benefits.map((benefit, index) => {
              const Icon = benefitIcons[index]
              return <article className="benefit-card" key={benefit.title}><span className={`benefit-icon benefit-icon-${index}`}><Icon size={20} aria-hidden="true" /></span><h3>{benefit.title}</h3><p>{benefit.text}</p></article>
            })}
          </div>
          <div className="benefits-footer"><span className="benefits-footer-mark"><Sparkles size={16} aria-hidden="true" /></span><p>{ar ? "خطوة صغيرة اليوم تصنع فرقاً حقيقياً غداً." : "A small step today can make a real difference tomorrow."}</p><a href="#choose-path">{t.start}<ArrowRight size={15} aria-hidden="true" /></a>
          </div>
        </section>

        <LandingExperience lang={lang} />
      </main>

      <footer className="public-footer"><a href="#home" className="public-brand"><span className="public-brand-mark" aria-hidden="true"><i /><i /><i /></span><span>feyn<span>loop</span></span></a><span>© 2025 FeynLoop</span><a href="#home" className="footer-back-top">{ar ? "العودة إلى الأعلى" : "Back to top"}<ArrowUpRight size={14} /></a></footer>
    </div>
  )
}
