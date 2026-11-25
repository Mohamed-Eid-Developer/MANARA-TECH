"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import useSWR, { mutate } from "swr"
import {
  ArrowLeft, ArrowRight, Award, BarChart3, BookOpen, BrainCircuit, BriefcaseBusiness,
  Activity, ChevronRight, CircleUserRound, Code2, Flame, Globe2, LayoutDashboard, Library,
  Lightbulb, Menu, MessageCircle, Sparkles, Trophy, X,
} from "lucide-react"
import { DashboardView } from "./dashboard-view"
import { DiscoverView } from "./discover-view"
import type { Language, Section } from "./types"
import { PublicHome } from "./public-home"
import { CareerAssessmentFlow } from "./career-assessment-flow"
import { LearningWorkspaceView } from "./learning-workspace-view"

type NavItem = { id: Section; label: string; icon: typeof LayoutDashboard }

const navCopy = {
  en: {
  dashboard: "Dashboard", discover: "Discover my path", analyze: "Analyze my CV", roadmap: "Learning roadmap", leaderboard: "Leaderboard", profile: "My profile",
  workspace: "YOUR WORKSPACE", learning: "LEARNING JOURNEY", community: "COMMUNITY", profileGroup: "ACCOUNT", demo: "DEMO SPACE", demoText: "Dashboard metrics are sample data. Your profile, resources, projects, and mentor history are saved to your account.", back: "Back", profileName: "Guest learner", member: "Career explorer", switchLanguage: "العربية", languageLabel: "Switch language to Arabic", signOut: "Demo profile",
    challengeEyebrow: "DAILY PRACTICE · 5 MIN", challengeTitle: "Sort a stream of events", challengePrompt: "A pipeline needs the newest events first. Which SQL query sorts the events by created_at, newest to oldest?", hint: "Hint: SQL uses ORDER BY, and DESC sorts from newest to oldest.", hintButton: "Show a hint", checkAnswer: "Check answer", close: "Close challenge", correct: "Exactly right. ORDER BY created_at DESC puts the newest events first.", incorrect: "Not quite. Look for the SQL sorting clause and a descending order.", reward: "Challenge completed · +40 XP", challengeAgain: "Already completed · nice work!", challengeSaveError: "Your challenge reward could not be saved. Please try again.", analyzeTitle: "Analyze your career fit", analyzeIntro: "Compare your current skills with a sample market profile for the role you want.", sample: "SAMPLE ANALYSIS", role: "Target career", level: "Target level", selectRole: "Choose a role", intern: "Intern", entry: "Entry-level", junior: "Junior", uploadTitle: "Add your CV", uploadDesc: "Upload a PDF to practice the flow. This demo does not read or store your file.", browse: "Choose a PDF", noFile: "No file selected", runAnalysis: "View sample analysis", analysisTitle: "Your sample skill-gap overview", readiness: "Career readiness", strong: "Strong skills", missing: "Skills to build", validate: "Skills to validate", suggestions: "CV improvement ideas", resultNote: "These illustrative results use sample data only — no CV extraction or live market analysis was performed.", skillsStrong: "SQL · Python · Data visualization", skillsMissing: "Airflow · Cloud storage · Data modeling", skillsValidate: "Git · Stakeholder communication", cvTip: "Add measurable outcomes to project descriptions.", cvTip2: "Include the dataset size and tools used in your analysis.", roadmapTitle: "Your learning roadmap", roadmapIntro: "A practical path toward your next career milestone.", selectedCareer: "SELECTED CAREER", noCareer: "Data Engineer", finish: "Mark complete", completed: "Completed", challenge: "Try a checkpoint challenge", resources: "Resources included", resourceList: "Short video · guided exercise · project brief", roadmapModules: ["Python foundations", "SQL for analytics", "Data modeling basics", "Build a batch pipeline"], weekly: "Weekly", allTime: "All time", rank: "Your position", nextRank: "Earn 120 XP to reach the next spot", activity: "Completed challenges", consistency: "Learning consistency", leaderboardTitle: "A community that learns together", leaderboardIntro: "Rankings celebrate steady learning and meaningful practice — not time spent.", position: "Rank", learner: "Learner", points: "XP", streak: "Streak", yours: "You", profileTitle: "Your profile", profileIntro: "Keep your goals and learning preferences up to date.", fullName: "Name", goal: "Career goal", interests: "Skills and interests", save: "Save changes", saved: "Profile updated for this demo session.", chooseGoal: "Choose a career goal", menu: "Open navigation", closeMenu: "Close navigation", logout: "Sign out",
  },
  ar: {
    dashboard: "لوحة التحكم", discover: "اكتشف مسارك", analyze: "حلّل سيرتي", roadmap: "خارطة التعلّم", leaderboard: "لوحة المتصدرين", profile: "ملفي الشخصي",
    workspace: "مساحتك", learning: "رحلة التعلّم", community: "المجتمع", profileGroup: "الحساب", demo: "مساحة تجريبية", demoText: "بيانات لوحة التحكم توضيحية؛ يُحفظ ملفك ومواردك ومشاريعك وسجل المرشد في حسابك.", back: "رجوع", profileName: "مستكشف ضيف", member: "مستكشف مهني", switchLanguage: "English", languageLabel: "التبديل إلى الإنجليزية", signOut: "ملف تجريبي",
    challengeEyebrow: "تدريب اليوم · ٥ دقائق", challengeTitle: "رتّب تدفق الأحداث", challengePrompt: "يحتاج خط البيانات إلى عرض أحدث الأحداث أولاً. أي استعلام SQL يرتب الأحداث حسب created_at من الأحدث إلى الأقدم؟", hint: "تلميح: نستخدم ORDER BY في SQL، وDESC ترتب من الأحدث إلى الأقدم.", hintButton: "عرض تلميح", checkAnswer: "تحقق من الإجابة", close: "إغلاق التحدي", correct: "إجابة صحيحة. يرتب ORDER BY created_at DESC الأحداث من الأحدث إلى الأقدم.", incorrect: "ليست الإجابة الصحيحة. ابحث عن عبارة الترتيب في SQL والترتيب التنازلي.", reward: "أكملت التحدي · +٤٠ نقطة", challengeAgain: "أكملت هذا التحدي من قبل، أحسنت!", challengeSaveError: "تعذر حفظ مكافأة التحدي. حاول مرة أخرى.", analyzeTitle: "حلّل مدى توافقك المهني", analyzeIntro: "قارن مهاراتك الحالية بملف سوق توضيحي للمسار الذي تختاره.", sample: "تحليل توضيحي", role: "المسار المستهدف", level: "المستوى المستهدف", selectRole: "اختر مساراً", intern: "متدرب", entry: "مبتدئ", junior: "مبتدئ متقدم", uploadTitle: "أضف سيرتك الذاتية", uploadDesc: "ارفع ملف PDF لتجربة الواجهة. هذا العرض لا يقرأ الملف ولا يخزنه.", browse: "اختر ملف PDF", noFile: "لم يتم اختيار ملف", runAnalysis: "عرض التحليل التوضيحي", analysisTitle: "نظرة توضيحية على فجوات المهارات", readiness: "الاستعداد المهني", strong: "مهارات قوية", missing: "مهارات للتطوير", validate: "مهارات تحتاج إلى إثبات", suggestions: "اقتراحات لتحسين السيرة", resultNote: "هذه النتائج التوضيحية تعتمد على بيانات عينة فقط — لم يتم استخراج محتوى السيرة أو تحليل سوق مباشر.", skillsStrong: "SQL · Python · تصور البيانات", skillsMissing: "Airflow · تخزين سحابي · نمذجة البيانات", skillsValidate: "Git · التواصل مع أصحاب المصلحة", cvTip: "أضف نتائج قابلة للقياس إلى وصف المشاريع.", cvTip2: "اذكر حجم مجموعة البيانات والأدوات المستخدمة في تحليلك.", roadmapTitle: "خارطة التعلّم", roadmapIntro: "خطوات عملية نحو محطتك المهنية التالية.", selectedCareer: "المسار المختار", noCareer: "مهندس بيانات", finish: "تحديد كمكتمل", completed: "مكتمل", challenge: "جرّب تحدي المرحلة", resources: "الموارد المتاحة", resourceList: "فيديو قصير · تمرين موجه · وصف مشروع", roadmapModules: ["أساسيات Python", "SQL للتحليل", "مبادئ نمذجة البيانات", "بناء خط بيانات دفعي"], weekly: "هذا الأسبوع", allTime: "طوال الوقت", rank: "ترتيبك", nextRank: "اجمع ١٢٠ نقطة للوصول إلى المركز التالي", activity: "التحديات المكتملة", consistency: "استمرارية التعلّم", leaderboardTitle: "مجتمع يتعلّم معاً", leaderboardIntro: "تحتفي لوحة الترتيب بالتعلّم المستمر والتطبيق المفيد، لا بالوقت الذي تقضيه.", position: "المركز", learner: "المتعلّم", points: "النقاط", streak: "السلسلة", yours: "أنت", profileTitle: "ملفك الشخصي", profileIntro: "حدّث أهدافك وتفضيلات التعلّم.", fullName: "الاسم", goal: "الهدف المهني", interests: "المهارات والاهتمامات", save: "حفظ التغييرات", saved: "تم تحديث الملف في هذه الجلسة التجريبية.", chooseGoal: "اختر هدفاً مهنياً", menu: "فتح القائمة", closeMenu: "إغلاق القائمة", logout: "تسجيل الخروج",
  },
}

const challengeAnswers = [
  "SELECT * FROM events ORDER BY created_at DESC;",
  "SELECT * FROM events WHERE created_at DESC;",
  "SORT events BY created_at DESC;",
  "SELECT * FROM events GROUP BY created_at DESC;",
]

const leaderboard = [
  { name: "Maya K.", role: "Data Analyst", xp: 1820, streak: 9 },
  { name: "Omar S.", role: "Backend Developer", xp: 1690, streak: 7 },
  { name: "Sara Ahmed", role: "Data Engineer", xp: 1510, streak: 4, current: true },
  { name: "Lina R.", role: "AI / ML", xp: 1440, streak: 6 },
  { name: "Adam N.", role: "Cybersecurity", xp: 1380, streak: 3 },
]

type LearningSummary = {
  authenticated: boolean
  isPremium: boolean
  user: { name: string; email: string } | null
  profile: { careerGoal: string; xp: number; streakCurrent: number } | null
}

const fetchLearningSummary = async (url: string): Promise<LearningSummary> => {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error("Learning summary unavailable")
  return response.json()
}

export default function AppShell({ initialUser, isQualityAdmin }: { initialUser: { name: string; email: string } | null; isQualityAdmin: boolean }) {
  const [lang, setLang] = useState<Language>("en")
  const [clientReady, setClientReady] = useState(false)
  const [active, setActive] = useState<Section>("dashboard")
  const [sectionHistory, setSectionHistory] = useState<Section[]>([])
  const [appEntered, setAppEntered] = useState(Boolean(initialUser))
  const [xp, setXp] = useState(1240)
  const [streak, setStreak] = useState(4)
  const [challengeOpen, setChallengeOpen] = useState(false)
  const [answer, setAnswer] = useState<number | null>(null)
  const [hintOpen, setHintOpen] = useState(false)
  const [challengeSolved, setChallengeSolved] = useState(false)
  const [challengeAlreadyAwarded, setChallengeAlreadyAwarded] = useState(false)
  const [challengeSaving, setChallengeSaving] = useState(false)
  const [challengeError, setChallengeError] = useState("")
  const [answerChecked, setAnswerChecked] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [weeklyBoard, setWeeklyBoard] = useState(true)

  const ar = lang === "ar"
  const t = navCopy[lang]
  const initialSummary: LearningSummary = { authenticated: Boolean(initialUser), isPremium: false, user: initialUser, profile: null }
  const { data: learner, mutate: mutateLearning } = useSWR<LearningSummary>("/api/learning", fetchLearningSummary, { fallbackData: initialSummary })
  const displayName = learner?.authenticated && learner.user
    ? learner.user.name?.trim() || learner.user.email
    : t.profileName
  const avatarLabel = displayName.split(/\s+/).map((part) => part[0]?.toLocaleUpperCase()).join("").slice(0, 2)
  const displayXp = learner?.authenticated ? learner.profile?.xp ?? 0 : xp
  const displayStreak = learner?.authenticated ? learner.profile?.streakCurrent ?? 0 : streak
  const displayMember = learner?.authenticated
    ? learner.isPremium ? (ar ? "عضو بريميوم" : "Premium member") : (ar ? "عضو مجاني" : "Free learner")
    : t.member

  useEffect(() => {
    setClientReady(true)
    document.documentElement.lang = lang
    document.documentElement.dir = ar ? "rtl" : "ltr"
  }, [ar, lang])
  const navItems: NavItem[] = [
    { id: "dashboard", label: t.dashboard, icon: LayoutDashboard },
    { id: "discover", label: t.discover, icon: BrainCircuit },
    { id: "analyze", label: t.analyze, icon: BarChart3 },
    { id: "roadmap", label: t.roadmap, icon: BookOpen },
    { id: "resources", label: ar ? "مكتبة التعلّم" : "Learning library", icon: Library },
    { id: "portfolio", label: ar ? "ملف المشاريع" : "Project portfolio", icon: BriefcaseBusiness },
    { id: "mentor", label: ar ? "مرشد التعلّم" : "Learning mentor", icon: MessageCircle },
    { id: "leaderboard", label: t.leaderboard, icon: Trophy },
    { id: "profile", label: t.profile, icon: CircleUserRound },
  ]
  const currentLabel = navItems.find((item) => item.id === active)?.label ?? t.dashboard
  const navigate = (next: Section) => {
    if (next !== active) {
      setSectionHistory((current) => [...current, active])
      setActive(next)
    }
    setMobileNavOpen(false)
  }

  const startJourney = (journey: "discover" | "analyze") => {
    setSectionHistory([])
    setActive(journey)
    setAppEntered(true)
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" })))
  }

  const goBack = () => {
    const previousSection = sectionHistory.at(-1)
    if (previousSection) {
      setSectionHistory((current) => current.slice(0, -1))
      setActive(previousSection)
      return
    }

    setAppEntered(false)
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      document.getElementById("choose-path")?.scrollIntoView({ behavior: "smooth" })
    }))
  }

  const openChallenge = () => {
    setAnswer(null)
    setAnswerChecked(false)
    setChallengeAlreadyAwarded(false)
    setChallengeError("")
    setHintOpen(false)
    setChallengeOpen(true)
  }

  const submitChallenge = async () => {
    if (answer === null || challengeSaving) return
    setChallengeError("")

    if (answer === 0 && learner?.authenticated) {
      setChallengeSaving(true)
      try {
        const response = await fetch("/api/learning", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "challenge", challengeId: "sort-events-created-at", answerIndex: answer }),
        })
        const result = await response.json().catch(() => null) as { ok?: boolean; awarded?: boolean } | null
        if (!response.ok || !result?.ok) throw new Error("challenge_reward_save_failed")
        setChallengeSolved(true)
        setChallengeAlreadyAwarded(!result.awarded)
        setAnswerChecked(true)
        void mutateLearning().catch(() => undefined)
      } catch {
        setChallengeError(t.challengeSaveError)
      } finally {
        setChallengeSaving(false)
      }
      return
    }

    setAnswerChecked(true)
    if (answer === 0 && !challengeSolved) {
      setChallengeSolved(true)
      setChallengeAlreadyAwarded(false)
      setXp((value) => value + 40)
      setStreak((value) => Math.max(value, 4))
    } else if (answer === 0) {
      setChallengeAlreadyAwarded(true)
    }
  }

  const renderActiveSection = () => {
    if (active === "dashboard") return <DashboardView lang={lang} name={displayName} xp={displayXp} streak={displayStreak} onNavigate={navigate} onChallenge={openChallenge} />
    if (active === "analyze") return <CareerAssessmentFlow lang={lang} />

    if (active === "leaderboard") return <div className="view-stack"><div className="page-intro"><div><p className="eyebrow">{ar ? "تقدم مشترك، مجتمع داعم" : "SHARED PROGRESS, SUPPORTIVE COMMUNITY"}</p><h1>{t.leaderboardTitle}</h1><p className="muted">{t.leaderboardIntro}</p></div><span className="intro-icon"><Trophy size={24} /></span></div><section className="panel leaderboard-panel"><div className="panel-heading"><div><p className="eyebrow">{ar ? "ترتيب المجتمع" : "COMMUNITY RANKINGS"}</p><h2>{weeklyBoard ? t.weekly : t.allTime}</h2></div><div className="segmented-control"><button className={weeklyBoard ? "active" : ""} onClick={() => setWeeklyBoard(true)}>{t.weekly}</button><button className={!weeklyBoard ? "active" : ""} onClick={() => setWeeklyBoard(false)}>{t.allTime}</button></div></div><div className="leaderboard-table"><div className="leaderboard-table-head"><span>{t.position}</span><span>{t.learner}</span><span>{t.points}</span><span>{t.streak}</span></div>{leaderboard.map((person, index) => <div className={`leaderboard-row ${person.current ? "current-user-row" : ""}`} key={person.name}><strong className="leader-rank">{index + 1}</strong><div className="leader-person"><span className="leader-avatar">{person.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><span><strong>{person.current ? t.yours : person.name}</strong><small>{ar ? "تعلّم تقني" : person.role}</small></span></div><strong>{Math.max(0, person.xp + (weeklyBoard ? -900 : 0)).toLocaleString()}</strong><span className="leader-streak"><Flame size={14} />{person.streak}</span></div>)}</div><div className="next-rank-note"><span className="note-icon"><Award size={16} /></span>{t.nextRank}</div></section></div>

    if (active === "roadmap" || active === "resources" || active === "portfolio" || active === "mentor" || active === "profile") {
      return <LearningWorkspaceView section={active} lang={lang} />
    }
    return null
  }

  return (
    <>
      <div hidden={appEntered}>
        <PublicHome lang={lang} onLanguageChange={() => setLang(ar ? "en" : "ar")} onStartJourney={startJourney} />
      </div>
      <div hidden={!appEntered}>
    <div className="app-shell" data-hydrated={clientReady ? "true" : "false"} dir={ar ? "rtl" : "ltr"} lang={lang}>
      <aside className={`app-sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup"><span className="brand-mark" aria-hidden="true"><Image src="/manara-symbol.svg" alt="" width={36} height={36} /></span><span className="brand-name">MANARA TECH</span><button className="mobile-close icon-button" aria-label={t.closeMenu} onClick={() => setMobileNavOpen(false)}><X size={17} /></button></div>
        <div className="sidebar-user"><span className="user-avatar">{avatarLabel}</span><span><strong>{displayName}</strong><small>{displayMember}</small></span><ChevronRight className="user-chevron" size={15} /></div>
        <nav className="side-navigation" aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
          <p className="nav-group-label">{t.workspace}</p>
          {navItems.slice(0, 1).map((item) => <NavButton key={item.id} item={item} active={active === item.id} onClick={() => navigate(item.id)} />)}
          <p className="nav-group-label">{t.learning}</p>
          {navItems.slice(1, 5).map((item) => <NavButton key={item.id} item={item} active={active === item.id} onClick={() => navigate(item.id)} />)}
          <p className="nav-group-label">{t.community}</p>
          {navItems.slice(5, 8).map((item) => <NavButton key={item.id} item={item} active={active === item.id} onClick={() => navigate(item.id)} />)}
          <p className="nav-group-label">{t.profileGroup}</p>
          {navItems.slice(8).map((item) => <NavButton key={item.id} item={item} active={active === item.id} onClick={() => navigate(item.id)} />)}
          <a className="nav-item premium-nav-item" href="/premium"><Sparkles size={17} aria-hidden="true" /><span>{ar ? "بريميوم" : "Premium"}</span><ChevronRight size={14} /></a>
          {isQualityAdmin && <><p className="nav-group-label">ADMIN · DEVELOPER</p><Link className="nav-item" href="/admin/quality"><Activity size={17} aria-hidden="true" /><span>Quality &amp; Reliability</span><ChevronRight size={14} aria-hidden="true" /></Link></>}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-demo"><span className="demo-tag inline-tag"><Sparkles size={11} />{t.demo}</span><p>{t.demoText}</p></div>
        <button className="sidebar-account" onClick={() => navigate("profile")}><span className="account-dot"><CircleUserRound size={15} /></span><span>{ar ? "إعدادات الحساب" : "Account settings"}</span><ChevronRight size={14} /></button>
      </aside>
      {mobileNavOpen && <button className="sidebar-scrim" aria-label={t.closeMenu} onClick={() => setMobileNavOpen(false)} />}

      <div className="app-main">
        <header className="topbar"><button className="mobile-menu icon-button" aria-label={t.menu} onClick={() => setMobileNavOpen(true)}><Menu size={20} /></button><div className="breadcrumbs"><button className="back-button" onClick={goBack}><ArrowLeft size={15} />{sectionHistory.length ? t.back : (ar ? "العودة لاختيار المسار" : "Back to Choose Your Path")}</button><span className="breadcrumb-current">{currentLabel}</span></div><div className="topbar-actions"><span className="topbar-streak"><Flame size={15} />{displayStreak}</span><button className="language-switch" onClick={() => setLang(ar ? "en" : "ar")} aria-label={t.languageLabel}><Globe2 size={16} /><span>{t.switchLanguage}</span></button><button className="topbar-avatar" onClick={() => navigate("profile")} aria-label={t.profile}><span>{avatarLabel}</span></button></div></header>
        <main className="page-content"><div hidden={active !== "discover"}><DiscoverView lang={lang} onChooseCareer={async (nextCareer) => { const response = await fetch("/api/career-journeys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: nextCareer }) }); const result = await response.json().catch(() => null); if (!response.ok) throw new Error(response.status === 401 ? (ar ? "سجّل الدخول لحفظ مسارك المهني." : "Sign in to save your career path.") : (ar ? "تعذر حفظ المسار. حاول مرة أخرى." : result?.error ?? "We couldn’t save your career path. Please try again.")); await mutate("/api/learning"); await mutate("/api/career-journeys"); navigate("roadmap") }} /></div><div hidden={active === "discover"}>{renderActiveSection()}</div></main>
        <footer className="app-footer"><span>© 2025 MANARA TECH</span><span>{ar ? "تعلّم على مهل. تقدّم بثبات." : "Learn at your pace. Grow with purpose."}</span></footer>
      </div>

      {challengeOpen && <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setChallengeOpen(false) }}><section className="challenge-dialog" role="dialog" aria-modal="true" aria-labelledby="challenge-title"><div className="dialog-header"><span className="challenge-dialog-icon"><Code2 size={20} /></span><button className="icon-button" onClick={() => setChallengeOpen(false)} aria-label={t.close}><X size={18} /></button></div><p className="eyebrow">{t.challengeEyebrow}</p><h2 id="challenge-title">{t.challengeTitle}</h2><p className="challenge-question">{t.challengePrompt}</p><div className="challenge-options">{challengeAnswers.map((option, index) => <button key={option} className={`challenge-option ${answer === index ? "selected" : ""} ${answerChecked && index === 0 ? "answer-correct" : ""} ${answerChecked && answer === index && index !== 0 ? "answer-wrong" : ""}`} onClick={() => { if (!answerChecked) setAnswer(index) }}><span className="answer-radio">{answer === index && <span />}</span><code>{option}</code></button>)}</div>{hintOpen && <p className="hint-message"><Lightbulb size={15} />{t.hint}</p>}{answerChecked && <p className={`challenge-feedback ${answer === 0 ? "feedback-correct" : "feedback-wrong"}`} role="status">{answer === 0 ? (challengeAlreadyAwarded ? t.challengeAgain : t.reward) : t.incorrect}</p>}{challengeError && <p className="career-inline-error" role="alert">{challengeError}</p>}<div className="dialog-actions"><button className="button button-quiet" onClick={() => setHintOpen(true)}><Lightbulb size={15} />{t.hintButton}</button><button className="button button-primary" disabled={answer === null || answerChecked || challengeSaving} aria-busy={challengeSaving} onClick={() => void submitChallenge()}>{t.checkAnswer}<ArrowRight size={15} /></button></div></section></div>}
    </div>
      </div>
    </>
  )
}

function NavButton({ item, active, onClick }: { item: NavItem; active: boolean; onClick: () => void }) {
  const Icon = item.icon
  return <button className={`nav-item ${active ? "nav-item-active" : ""}`} aria-current={active ? "page" : undefined} onClick={onClick}><Icon size={18} /><span>{item.label}</span>{active && <span className="nav-indicator" />}</button>
}
