"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import useSWR from "swr"
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpenCheck,
  BrainCircuit, Check, ChevronDown, Compass, Crown, Globe2, LogOut, Menu,
  SearchCheck, Sparkles, Target, X,
} from "lucide-react"
import { authClient, refreshAuthBoundData } from "@/lib/auth/client"
import type { Language, Section } from "./types"
import { HowItWorksSection } from "./how-it-works-section"
import { LandingExperience } from "./landing-experience"
import { LearningJourneySection } from "./learning-journey-section"

type Journey = Extract<Section, "discover" | "analyze">

const copy = {
  en: {
    navHome: "Home", navHow: "How It Works", navAbout: "About", navJourney: "Your Learning Journey", navPlatform: "Platform", navFaq: "FAQ", navOpen: "Open menu", navClose: "Close menu", start: "Start your journey", language: "Switch language to Arabic", languageLabel: "العربية",
    eyebrow: "CAREER CLARITY, BUILT AROUND YOU", heroTitle: "Your next chapter starts with a clearer path.", heroLead: "MANARA TECH helps you discover a career that fits—or build the skills for the one you already want.", heroBody: "Turn the guesswork of career growth into small, confident steps shaped by real-world role requirements.", heroCta: "Start Your Journey", howCta: "See how it works", proof: "A thoughtful place to explore what’s next", marketTitle: "Built around real market skills", marketText: "Know what roles ask for, then focus your learning where it matters.", heroNote: "Small steps. Real momentum.", heroNoteSub: "A career journey that moves at your pace.", scroll: "Scroll to explore", ticker1: "Discover your direction", ticker2: "Build useful skills", ticker3: "Show what you can do",
    howEyebrow: "A CLEARER WAY FORWARD", howTitle: "From wondering to moving forward.", howLead: "A guided journey that meets you where you are—and helps you take the next step with purpose.", direction: "Discover your direction", directionText: "Explore roles that fit your strengths and interests.", skills: "Understand your skills", skillsText: "See the abilities you already bring.", gaps: "Identify your gaps", gapsText: "Compare your profile with real role requirements.", learn: "Learn & practice", learnText: "Follow a focused roadmap and try hands-on challenges.", prove: "Prove your skills", proveText: "Collect projects and milestones that show your growth.", track: "Track your progress", trackText: "Celebrate steady progress and keep your momentum.",
    unsureLabel: "STARTING WITH CURIOSITY", unsureTitle: "Not sure which career is right for you?", unsureText: "Explore your strengths, try a mini challenge, and see career paths you can grow into.", unsureSteps: ["Answer a short assessment", "Explore matched careers", "Get a learning roadmap"],
    goalLabel: "STARTING WITH A GOAL", goalTitle: "Already know where you want to go?", goalText: "Compare your CV with role requirements, discover skill gaps, and turn them into a practical plan.", goalSteps: ["Add your CV and target role", "See your skill gaps", "Follow your improvement plan"],
    pathEyebrow: "TWO WAYS TO FIND YOUR NEXT STEP", pathTitle: "Choose the journey that feels right.", pathLead: "Start with a question, or start with a goal. We’ll help you make a plan either way.", discoverLabel: "FOR THE CURIOUS", discoverTitle: "Discover My Path", discoverText: "Not sure which career suits you? Take a thoughtful assessment, explore recommended roles, try mini challenges, and receive a personalized learning roadmap.", discoverPoints: ["A short strengths and interests assessment", "Career recommendations to explore", "Mini challenges and a personalized roadmap"], discoverCta: "Explore careers", analyzeLabel: "FOR THE FOCUSED", analyzeTitle: "Analyze My Career", analyzeText: "Already have a target career? Add your CV, compare your skills with current role requirements, uncover gaps, and get a personalized improvement plan.", analyzePoints: ["Compare your skills with job requirements", "Understand strengths and areas to build", "Get a clear, actionable improvement plan"], analyzeCta: "Analyze my skills", discoverVisual: "Find a role that fits", analyzeVisual: "See what to learn next", howMany: "A simple path, shaped around you", footnote: "No pressure to have it all figured out. Just a good place to begin.", benefitsEyebrow: "A BETTER WAY TO GROW", benefitsTitle: "What you gain with MANARA TECH", benefitsLead: "Make your next move with more confidence, clearer priorities, and proof of what you can do.", benefits: [{ title: "Career clarity", text: "See which directions fit your interests, strengths, and ambitions." }, { title: "Market awareness", text: "Focus on the skills employers actually ask for in your target role." }, { title: "Personalized learning", text: "Follow a roadmap shaped around the skills you want to build next." }, { title: "Practical experience", text: "Learn by making projects and tackling hands-on challenges." }, { title: "Skill validation", text: "Check your progress and see your strengths take shape over time." }, { title: "Momentum that lasts", text: "Keep showing up with small wins, streaks, and meaningful milestones." }],
  },
  ar: {
    navHome: "الرئيسية", navHow: "كيف تعمل", navAbout: "نبذة عنا", navJourney: "رحلتك التعليمية", navPlatform: "المنصة", navFaq: "الأسئلة الشائعة", navOpen: "فتح القائمة", navClose: "إغلاق القائمة", start: "ابدأ رحلتك", language: "التبديل إلى الإنجليزية", languageLabel: "English",
    eyebrow: "وضوح مهني، مصمم حولك", heroTitle: "فصلك المهني القادم يبدأ بمسار أوضح.", heroLead: "تساعدك MANARA TECH على اكتشاف مهنة تناسبك، أو بناء المهارات للمهنة التي تطمح إليها.", heroBody: "حوّل حيرة التطور المهني إلى خطوات صغيرة وواثقة، مستندة إلى متطلبات الوظائف الواقعية.", heroCta: "ابدأ رحلتك", howCta: "اكتشف كيف تعمل", proof: "مساحة هادئة لاستكشاف خطوتك القادمة", marketTitle: "مهارات مستمدة من سوق العمل", marketText: "تعرّف على متطلبات المهن وركّز تعلّمك حيث يصنع فرقاً.", heroNote: "خطوات صغيرة. أثر حقيقي.", heroNoteSub: "رحلة مهنية تسير بإيقاعك.", scroll: "تابع لاستكشاف المزيد", ticker1: "اكتشف اتجاهك", ticker2: "ابنِ مهارات مفيدة", ticker3: "أظهر ما تستطيع",
    howEyebrow: "طريق أوضح إلى الأمام", howTitle: "من التساؤل إلى التقدم.", howLead: "رحلة منظمة تبدأ من مكانك وتساعدك على اتخاذ الخطوة التالية بهدف واضح.", direction: "اكتشف اتجاهك", directionText: "استكشف أدواراً تناسب نقاط قوتك واهتماماتك.", skills: "افهم مهاراتك", skillsText: "تعرّف على القدرات التي تمتلكها بالفعل.", gaps: "حدد الفجوات", gapsText: "قارن ملفك بمتطلبات الأدوار الواقعية.", learn: "تعلّم وتدرّب", learnText: "اتبع خارطة مركزة وجرّب تحديات عملية.", prove: "أثبت مهاراتك", proveText: "اجمع المشاريع والمحطات التي تُظهر تطورك.", track: "تابع تقدمك", trackText: "احتفل بالتقدم المستمر وحافظ على حماسك.",
    unsureLabel: "ابدأ بالفضول", unsureTitle: "لست متأكداً من المسار المناسب؟", unsureText: "اكتشف نقاط قوتك، وجرّب تحدياً صغيراً، وتعرّف على مسارات يمكنك التطور فيها.", unsureSteps: ["أجب عن تقييم قصير", "استكشف المهن المقترحة", "احصل على خارطة تعلم"],
    goalLabel: "ابدأ بهدف واضح", goalTitle: "تعرف بالفعل إلى أين تريد الوصول؟", goalText: "قارن سيرتك بمتطلبات الدور، واكتشف فجوات المهارات، وحوليها إلى خطة عملية.", goalSteps: ["أضف سيرتك والدور المستهدف", "اكتشف فجوات مهاراتك", "اتبع خطة تطويرك"],
    pathEyebrow: "طريقتان للخطوة القادمة", pathTitle: "اختر الرحلة الأقرب إليك.", pathLead: "ابدأ بسؤال أو بهدف. سنساعدك على وضع خطة في الحالتين.", discoverLabel: "لمن يبحث عن اتجاه", discoverTitle: "اكتشف مساري", discoverText: "لست متأكداً من المهنة المناسبة؟ أجب عن تقييم مدروس، واستكشف المهن المقترحة، وجرّب تحديات قصيرة، واحصل على خارطة تعلم شخصية.", discoverPoints: ["تقييم قصير لنقاط القوة والاهتمامات", "توصيات مهنية تستحق الاستكشاف", "تحديات مصغرة وخارطة تعلم شخصية"], discoverCta: "استكشف المهن", analyzeLabel: "لمن لديه هدف", analyzeTitle: "حلّل مساري المهني", analyzeText: "لديك مهنة مستهدفة؟ أضف سيرتك، وقارن مهاراتك بمتطلبات الدور الحالية، واكتشف الفجوات، واحصل على خطة تطوير شخصية.", analyzePoints: ["قارن مهاراتك بمتطلبات الوظائف", "افهم نقاط القوة والمهارات التي تحتاجها", "احصل على خطة تطوير واضحة وقابلة للتطبيق"], analyzeCta: "حلّل مهاراتي", discoverVisual: "اكتشف مهنة تناسبك", analyzeVisual: "تعرّف على خطوتك التعليمية التالية", howMany: "مسار بسيط، صُمم حولك", footnote: "لا داعي لأن تملك جميع الإجابات. هنا بداية جيدة.", benefitsEyebrow: "طريقة أفضل للتطور", benefitsTitle: "ما الذي ستكسبه مع MANARA TECH؟", benefitsLead: "اتخذ خطوتك القادمة بثقة أكبر وأولويات أوضح ودليل ملموس على قدراتك.", benefits: [{ title: "وضوح مهني", text: "اكتشف المسارات التي تناسب اهتماماتك ونقاط قوتك وطموحاتك." }, { title: "معرفة متطلبات السوق", text: "ركّز على المهارات التي تطلبها الشركات فعلياً في مسارك المستهدف." }, { title: "تعلّم مخصص", text: "اتبع خارطة تعلم مبنية حول المهارات التي ترغب في تطويرها." }, { title: "خبرة عملية", text: "تعلّم من خلال تنفيذ المشاريع وحل التحديات العملية." }, { title: "التحقق من المهارات", text: "اختبر تقدمك ولاحظ نمو نقاط قوتك مع الوقت." }, { title: "استمرارية وحافز", text: "حافظ على تقدمك بانتصارات صغيرة وسلاسل تعلم ومحطات مهمة." }],
  },
}

const benefitIcons = [Compass, Globe2, BookOpenCheck, BrainCircuit, SearchCheck, Sparkles]

type HeaderAccount = { authenticated: boolean; user: { name: string; email: string } | null }

const fetchHeaderAccount = async (url: string): Promise<HeaderAccount> => {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error("Account unavailable")
  return response.json()
}

export function PublicHome({ lang, onLanguageChange, onStartJourney }: { lang: Language; onLanguageChange: () => void; onStartJourney: (journey: Journey) => void }) {
  const ar = lang === "ar"
  const t = copy[lang]
  const [activeSection, setActiveSection] = useState("home")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [accountError, setAccountError] = useState("")
  const { data: account } = useSWR<HeaderAccount>("/api/learning", fetchHeaderAccount, { revalidateOnFocus: true, shouldRetryOnError: false })
  const accountName = account?.user?.name || account?.user?.email || "MANARA TECH learner"
  const accountInitials = accountName.split(/[\s@]+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")

  const handleHeaderSignOut = async () => {
    setAccountError("")
    try {
      const result = await authClient.signOut()
      if (result.error) throw new Error("sign_out_failed")
      await refreshAuthBoundData(false)
    } catch {
      setAccountError(ar ? "تعذر تسجيل الخروج. حاول مجدداً." : "We couldn’t sign you out. Please try again.")
    }
  }

  useEffect(() => {
    const sections = ["home", "how-it-works", "benefits", "your-learning-journey", "choose-path", "journey-preview", "progress-journey", "learn-by-playing", "faq"]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)
    const nav = document.querySelector<HTMLElement>(".public-nav")
    let frame = 0

    const updateActiveSection = () => {
      frame = 0
      if (!sections.length) return

      const navBottom = nav?.getBoundingClientRect().bottom ?? 0
      const trackingLine = Math.max(navBottom + 24, Math.min(window.innerHeight * 0.38, navBottom + 110))
      const current = sections.findLast((section) => section.getBoundingClientRect().top <= trackingLine)
        ?? sections.find((section) => section.getBoundingClientRect().bottom > navBottom)
        ?? sections[0]

      const navSection = current.id === "choose-path"
        ? "your-learning-journey"
        : current.id === "progress-journey" || current.id === "learn-by-playing"
          ? "journey-preview"
          : current.id

      setActiveSection((active) => active === navSection ? active : navSection)
    }

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateActiveSection)
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate)
    window.addEventListener("hashchange", scheduleUpdate)

    const resizeObserver = new ResizeObserver(scheduleUpdate)
    if (nav) resizeObserver.observe(nav)
    const main = document.querySelector("main")
    if (main) resizeObserver.observe(main)
    sections.forEach((section) => resizeObserver.observe(section))

    scheduleUpdate()

    return () => {
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      window.removeEventListener("hashchange", scheduleUpdate)
      resizeObserver.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  const toggleLanguage = () => {
    onLanguageChange()
    const anchor = window.location.hash.slice(1)
    if (anchor) window.requestAnimationFrame(() => window.requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" })))
  }

  return (
    <div className="public-home" dir={ar ? "rtl" : "ltr"} lang={lang}>
      <header className="public-nav">
        <a href="#home" className="public-brand" aria-label="MANARA TECH home" onClick={() => setMobileMenuOpen(false)}><span className="public-brand-mark" aria-hidden="true"><Image src="/manara-symbol.svg" alt="" width={44} height={22} /></span><span>MANARA TECH</span></a>
        <button className="public-mobile-toggle" type="button" aria-label={mobileMenuOpen ? t.navClose : t.navOpen} aria-expanded={mobileMenuOpen} aria-controls="public-navigation" onClick={() => setMobileMenuOpen((open) => !open)}>{mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}</button>
        <nav id="public-navigation" className={`public-nav-links ${mobileMenuOpen ? "is-open" : ""}`} aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
          <a className={activeSection === "home" ? "is-active" : ""} aria-current={activeSection === "home" ? "location" : undefined} href="#home" onClick={() => setMobileMenuOpen(false)}>{t.navHome}</a>
          <a className={activeSection === "how-it-works" ? "is-active" : ""} aria-current={activeSection === "how-it-works" ? "location" : undefined} href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>{t.navHow}</a>
          <a className={activeSection === "benefits" ? "is-active" : ""} aria-current={activeSection === "benefits" ? "location" : undefined} href="#benefits" onClick={() => setMobileMenuOpen(false)}>{t.navAbout}</a>
          <a className={activeSection === "your-learning-journey" ? "is-active" : ""} aria-current={activeSection === "your-learning-journey" ? "location" : undefined} href="#your-learning-journey" onClick={() => setMobileMenuOpen(false)}>{t.navJourney}</a>
          <a className={activeSection === "journey-preview" ? "is-active" : ""} aria-current={activeSection === "journey-preview" ? "location" : undefined} href="#journey-preview" onClick={() => setMobileMenuOpen(false)}>{t.navPlatform}</a>
          <a className={activeSection === "faq" ? "is-active" : ""} aria-current={activeSection === "faq" ? "location" : undefined} href="#faq" onClick={() => setMobileMenuOpen(false)}>{t.navFaq}</a>
        </nav>
        <div className="public-nav-actions">
          {account?.authenticated ? (
            <details className="public-account-menu">
              <summary className="public-account-trigger" aria-label={ar ? "قائمة الحساب" : "Account menu"}><span className="public-account-avatar">{accountInitials}</span><span className="public-account-name">{accountName}</span><ChevronDown size={13} /></summary>
              <div className="public-account-dropdown">
                <Link href="/profile" onClick={() => setMobileMenuOpen(false)}>{ar ? "الملف الشخصي" : "Profile"}</Link>
                <a href="#your-learning-journey" onClick={() => setMobileMenuOpen(false)}>{t.navJourney}</a>
                <button type="button" onClick={() => void handleHeaderSignOut()}><LogOut size={14} />{ar ? "تسجيل الخروج" : "Log out"}</button>
                {accountError && <p className="public-account-error" role="alert">{accountError}</p>}
              </div>
            </details>
          ) : (
            <div className="public-auth-actions">
              <Link href="/login" className="public-login-link">{ar ? "تسجيل الدخول" : "Log in"}</Link>
              <Link href="/sign-up" className="public-signup-link">{ar ? "إنشاء حساب" : "Sign up"}</Link>
            </div>
          )}
          <Link href="/premium" className="public-premium-button"><Crown size={14} aria-hidden="true" /><span>{ar ? "بريميوم" : "Premium"}</span></Link>
          <button className="public-language" onClick={toggleLanguage} aria-label={t.language}><Globe2 size={16} /><span>{t.languageLabel}</span></button>
        </div>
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
            <Image src="/feynloop-career-hero.png" alt={ar ? "شخص يستكشف مساره المهني في مساحة عمل مشرقة" : "A learner exploring her career path in a bright workspace"} fill priority sizes="(max-width: 800px) 100vw, 54vw" className="hero-photo" />
            <div className="hero-image-shade" />
            <div className="hero-note-card"><span className="hero-note-icon"><Sparkles size={16} /></span><span><strong>{t.heroNote}</strong><small>{t.heroNoteSub}</small></span></div>
            <div className="market-note"><span className="market-note-icon"><Target size={16} /></span><span><strong>{t.marketTitle}</strong><small>{t.marketText}</small></span></div>
            <span className="hero-image-index">01 <i /> 03</span>
          </div>
          <a href="#how-it-works" className="hero-scroll" aria-label={t.scroll}><span>{t.scroll}</span><ArrowDown size={14} /></a>
        </section>

        <HowItWorksSection lang={lang} onStartJourney={onStartJourney} />

        <section className="public-proof-strip" aria-label={t.howMany}><span>{t.howMany}</span><i /><span>{t.ticker1}</span><i /><span>{t.ticker2}</span><i /><span>{t.ticker3}</span>        </section>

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

        <LearningJourneySection lang={lang} onStartJourney={onStartJourney} />
        <LandingExperience lang={lang} />
      </main>

      <footer className="public-footer"><a href="#home" className="public-brand"><span className="public-brand-mark" aria-hidden="true"><Image src="/manara-symbol.svg" alt="" width={44} height={22} /></span><span>MANARA TECH</span></a><span>© 2025 MANARA TECH</span><a href="#home" className="footer-back-top">{ar ? "العودة إلى الأعلى" : "Back to top"}<ArrowUpRight size={14} /></a></footer>
    </div>
  )
}
