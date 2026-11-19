"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import {
  ArrowLeft, ArrowRight, Award, BarChart3, BookOpen, BrainCircuit, Check,
  ChevronRight, CircleUserRound, Code2, Flame, Globe2, LayoutDashboard,
  Lightbulb, LogOut, Menu, Sparkles, Target, Trophy, UploadCloud, X,
} from "lucide-react"
import { DashboardView } from "./dashboard-view"
import { DiscoverView } from "./discover-view"
import type { Language, Section } from "./types"
import { PublicHome } from "./public-home"

type NavItem = { id: Section; label: string; icon: typeof LayoutDashboard }

const navCopy = {
  en: {
    dashboard: "Dashboard", discover: "Discover my path", analyze: "Analyze my CV", roadmap: "Learning roadmap", leaderboard: "Leaderboard", profile: "My profile",
    workspace: "YOUR WORKSPACE", learning: "LEARNING JOURNEY", community: "COMMUNITY", profileGroup: "ACCOUNT", demo: "DEMO SPACE", demoText: "Sample data only. Your progress stays in this session.", back: "Back", profileName: "Sara Ahmed", member: "Career explorer", hello: "Hi, Sara", switchLanguage: "العربية", languageLabel: "Switch language to Arabic", signOut: "Demo profile",
    challengeEyebrow: "DAILY PRACTICE · 5 MIN", challengeTitle: "Sort a stream of events", challengePrompt: "A pipeline needs the newest events first. Which SQL query sorts the events by created_at, newest to oldest?", hint: "Hint: SQL uses ORDER BY, and DESC sorts from newest to oldest.", hintButton: "Show a hint", checkAnswer: "Check answer", close: "Close challenge", correct: "Exactly right. ORDER BY created_at DESC puts the newest events first.", incorrect: "Not quite. Look for the SQL sorting clause and a descending order.", reward: "Challenge completed · +40 XP", challengeAgain: "Already completed · nice work!", analyzeTitle: "Analyze your career fit", analyzeIntro: "Compare your current skills with a sample market profile for the role you want.", sample: "SAMPLE ANALYSIS", role: "Target career", level: "Target level", selectRole: "Choose a role", intern: "Intern", entry: "Entry-level", junior: "Junior", uploadTitle: "Add your CV", uploadDesc: "Upload a PDF to practice the flow. This demo does not read or store your file.", browse: "Choose a PDF", noFile: "No file selected", runAnalysis: "View sample analysis", analysisTitle: "Your sample skill-gap overview", readiness: "Career readiness", strong: "Strong skills", missing: "Skills to build", validate: "Skills to validate", suggestions: "CV improvement ideas", resultNote: "These illustrative results use sample data only — no CV extraction or live market analysis was performed.", skillsStrong: "SQL · Python · Data visualization", skillsMissing: "Airflow · Cloud storage · Data modeling", skillsValidate: "Git · Stakeholder communication", cvTip: "Add measurable outcomes to project descriptions.", cvTip2: "Include the dataset size and tools used in your analysis.", roadmapTitle: "Your learning roadmap", roadmapIntro: "A practical path toward your next career milestone.", selectedCareer: "SELECTED CAREER", noCareer: "Data Engineer", finish: "Mark complete", completed: "Completed", challenge: "Try a checkpoint challenge", resources: "Resources included", resourceList: "Short video · guided exercise · project brief", roadmapModules: ["Python foundations", "SQL for analytics", "Data modeling basics", "Build a batch pipeline"], weekly: "Weekly", allTime: "All time", rank: "Your position", nextRank: "Earn 120 XP to reach the next spot", activity: "Completed challenges", consistency: "Learning consistency", leaderboardTitle: "A community that learns together", leaderboardIntro: "Rankings celebrate steady learning and meaningful practice — not time spent.", position: "Rank", learner: "Learner", points: "XP", streak: "Streak", yours: "You", profileTitle: "Your profile", profileIntro: "Keep your goals and learning preferences up to date.", fullName: "Name", goal: "Career goal", interests: "Skills and interests", save: "Save changes", saved: "Profile updated for this demo session.", chooseGoal: "Choose a career goal", menu: "Open navigation", closeMenu: "Close navigation", logout: "Sign out",
  },
  ar: {
    dashboard: "لوحة التحكم", discover: "اكتشفي مساري", analyze: "حلّلي سيرتي", roadmap: "خارطة التعلّم", leaderboard: "لوحة المتصدرين", profile: "ملفي الشخصي",
    workspace: "مساحتك", learning: "رحلة التعلّم", community: "المجتمع", profileGroup: "الحساب", demo: "مساحة تجريبية", demoText: "بيانات توضيحية فقط. يبقى تقدمك في هذه الجلسة.", back: "رجوع", profileName: "سارة أحمد", member: "مستكشفة مهنية", hello: "مرحباً، سارة", switchLanguage: "English", languageLabel: "التبديل إلى الإنجليزية", signOut: "ملف تجريبي",
    challengeEyebrow: "تدريب اليوم · ٥ دقائق", challengeTitle: "رتّبي تدفق الأحداث", challengePrompt: "يحتاج خط البيانات إلى عرض أحدث الأحداث أولاً. أي استعلام SQL يرتب الأحداث حسب created_at من الأحدث إلى الأقدم؟", hint: "تلميح: نستخدم ORDER BY في SQL، وDESC ترتب من الأحدث إلى الأقدم.", hintButton: "عرض تلميح", checkAnswer: "تحققي من الإجابة", close: "إغلاق التحدي", correct: "إجابة صحيحة. يرتب ORDER BY created_at DESC الأحداث من الأحدث إلى الأقدم.", incorrect: "ليست الإجابة الصحيحة. ابحثي عن عبارة الترتيب في SQL والترتيب التنازلي.", reward: "أكملتِ التحدي · +٤٠ نقطة", challengeAgain: "أكملتِ هذا التحدي من قبل، أحسنتِ!", analyzeTitle: "حلّلي مدى توافقك المهني", analyzeIntro: "قارني مهاراتك الحالية بملف سوق توضيحي للمسار الذي تختارينه.", sample: "تحليل توضيحي", role: "المسار المستهدف", level: "المستوى المستهدف", selectRole: "اختاري مساراً", intern: "متدربة", entry: "مبتدئة", junior: "مبتدئة متقدمة", uploadTitle: "أضيفي سيرتك الذاتية", uploadDesc: "ارفعي ملف PDF لتجربة الواجهة. هذا العرض لا يقرأ الملف ولا يخزنه.", browse: "اختاري ملف PDF", noFile: "لم يتم اختيار ملف", runAnalysis: "عرض التحليل التوضيحي", analysisTitle: "نظرة توضيحية على فجوات المهارات", readiness: "الاستعداد المهني", strong: "مهارات قوية", missing: "مهارات للتطوير", validate: "مهارات تحتاج إلى إثبات", suggestions: "اقتراحات لتحسين السيرة", resultNote: "هذه النتائج التوضيحية تعتمد على بيانات عينة فقط — لم يتم استخراج محتوى السيرة أو تحليل سوق مباشر.", skillsStrong: "SQL · Python · تصور البيانات", skillsMissing: "Airflow · تخزين سحابي · نمذجة البيانات", skillsValidate: "Git · التواصل مع أصحاب المصلحة", cvTip: "أضيفي نتائج قابلة للقياس إلى وصف المشاريع.", cvTip2: "اذكري حجم مجموعة البيانات والأدوات المستخدمة في تحليلك.", roadmapTitle: "خارطة التعلّم", roadmapIntro: "خطوات عملية نحو محطتك المهنية التالية.", selectedCareer: "المسار المختار", noCareer: "مهندسة بيانات", finish: "تحديد كمكتمل", completed: "مكتمل", challenge: "جرّبي تحدي المرحلة", resources: "الموارد المتاحة", resourceList: "فيديو قصير · تمرين موجه · وصف مشروع", roadmapModules: ["أساسيات Python", "SQL للتحليل", "مبادئ نمذجة البيانات", "بناء خط بيانات دفعي"], weekly: "هذا الأسبوع", allTime: "طوال الوقت", rank: "ترتيبك", nextRank: "اجمعي ١٢٠ نقطة للوصول إلى المركز التالي", activity: "التحديات المكتملة", consistency: "استمرارية التعلّم", leaderboardTitle: "مجتمع يتعلّم معاً", leaderboardIntro: "تحتفي لوحة الترتيب بالتعلّم المستمر والتطبيق المفيد، لا بالوقت الذي تقضينه.", position: "المركز", learner: "المتعلّمة", points: "النقاط", streak: "السلسلة", yours: "أنتِ", profileTitle: "ملفك الشخصي", profileIntro: "حدّثي أهدافك وتفضيلات التعلّم.", fullName: "الاسم", goal: "الهدف المهني", interests: "المهارات والاهتمامات", save: "حفظ التغييرات", saved: "تم تحديث الملف في هذه الجلسة التجريبية.", chooseGoal: "اختاري هدفاً مهنياً", menu: "فتح القائمة", closeMenu: "إغلاق القائمة", logout: "تسجيل الخروج",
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

export default function AppShell() {
  const [lang, setLang] = useState<Language>("en")
  const [active, setActive] = useState<Section>("dashboard")
  const [sectionHistory, setSectionHistory] = useState<Section[]>([])
  const [appEntered, setAppEntered] = useState(false)
  const [xp, setXp] = useState(1240)
  const [streak, setStreak] = useState(4)
  const [career, setCareer] = useState("Data Engineer")
  const [challengeOpen, setChallengeOpen] = useState(false)
  const [answer, setAnswer] = useState<number | null>(null)
  const [hintOpen, setHintOpen] = useState(false)
  const [challengeSolved, setChallengeSolved] = useState(false)
  const [answerChecked, setAnswerChecked] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [weeklyBoard, setWeeklyBoard] = useState(true)
  const [selectedRole, setSelectedRole] = useState("")
  const [selectedLevel, setSelectedLevel] = useState("entry")
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState("")
  const [analysisReady, setAnalysisReady] = useState(false)
  const [modulesDone, setModulesDone] = useState([true, false, false, false])
  const [profileName, setProfileName] = useState("Sara Ahmed")
  const [profileGoal, setProfileGoal] = useState("Data Engineer")
  const [profileSaved, setProfileSaved] = useState(false)

  const ar = lang === "ar"
  const t = navCopy[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = ar ? "rtl" : "ltr"
  }, [ar, lang])
  const navItems: NavItem[] = [
    { id: "dashboard", label: t.dashboard, icon: LayoutDashboard },
    { id: "discover", label: t.discover, icon: BrainCircuit },
    { id: "analyze", label: t.analyze, icon: BarChart3 },
    { id: "roadmap", label: t.roadmap, icon: BookOpen },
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
    setHintOpen(false)
    setChallengeOpen(true)
  }

  const submitChallenge = () => {
    if (answer === null) return
    setAnswerChecked(true)
    if (answer === 0 && !challengeSolved) {
      setChallengeSolved(true)
      setXp((value) => value + 40)
      setStreak((value) => Math.max(value, 4))
    }
  }

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setFileError("")
    setAnalysisReady(false)
    if (file && file.type !== "application/pdf") {
      setFileError(ar ? "يرجى اختيار ملف PDF." : "Please choose a PDF file.")
      setCvFile(null)
      return
    }
    setCvFile(file)
  }

  const saveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProfileSaved(true)
  }

  const toggleModule = (index: number) => {
    setModulesDone((current) => {
      if (current[index]) return current
      const next = [...current]
      next[index] = true
      setXp((value) => value + 30)
      return next
    })
  }

  const renderActiveSection = () => {
    if (active === "dashboard") return <DashboardView lang={lang} xp={xp} streak={streak} onNavigate={navigate} onChallenge={openChallenge} />
    if (active === "analyze") return (
      <div className="view-stack">
        <div className="page-intro"><div><p className="eyebrow">{ar ? "قارني مهاراتك بمتطلبات المسار" : "YOUR EXPERIENCE, YOUR NEXT STEP"}</p><h1>{t.analyzeTitle}</h1><p className="muted">{t.analyzeIntro}</p></div><span className="intro-icon"><BarChart3 size={24} /></span></div>
        <section className="panel analyze-form-panel"><span className="demo-tag inline-tag"><Sparkles size={12} />{t.sample}</span><div className="form-grid"><label className="form-field"><span>{t.role}</span><select value={selectedRole} onChange={(event) => { setSelectedRole(event.target.value); setAnalysisReady(false) }}><option value="">{t.selectRole}</option><option>Data Engineer</option><option>Data Analyst</option><option>Backend Developer</option><option>AI / ML Engineer</option><option>Cybersecurity Analyst</option></select></label><label className="form-field"><span>{t.level}</span><select value={selectedLevel} onChange={(event) => setSelectedLevel(event.target.value)}><option value="intern">{t.intern}</option><option value="entry">{t.entry}</option><option value="junior">{t.junior}</option></select></label></div>
          <label className="upload-zone"><UploadCloud size={24} /><strong>{t.uploadTitle}</strong><span>{t.uploadDesc}</span><span className="button button-outline upload-button">{t.browse}</span><span className="file-name">{cvFile?.name ?? t.noFile}</span><input aria-label={t.uploadTitle} type="file" accept="application/pdf,.pdf" onChange={handleFile} /></label>
          {fileError && <p className="form-error" role="alert">{fileError}</p>}
          <button className="button button-primary" disabled={!selectedRole} onClick={() => setAnalysisReady(true)}>{t.runAnalysis}<ChevronRight size={16} /></button>
        </section>
        {analysisReady && <section className="panel results-panel"><div className="panel-heading"><div><p className="eyebrow">{t.sample}</p><h2>{t.analysisTitle}</h2></div><span className="readiness-score">72%</span></div><p className="muted result-note">{t.resultNote}</p><div className="readiness-track"><span style={{ width: "72%" }} /></div><div className="analysis-columns"><article className="skill-group"><h3><span className="skill-status status-strong"><Check size={14} /></span>{t.strong}</h3><p>{t.skillsStrong}</p></article><article className="skill-group"><h3><span className="skill-status status-missing"><Target size={14} /></span>{t.missing}</h3><p>{t.skillsMissing}</p></article><article className="skill-group"><h3><span className="skill-status status-validate"><Lightbulb size={14} /></span>{t.validate}</h3><p>{t.skillsValidate}</p></article></div><div className="tips-box"><strong>{t.suggestions}</strong><ul><li>{t.cvTip}</li><li>{t.cvTip2}</li></ul></div><button className="button button-secondary" onClick={() => navigate("roadmap")}>{ar ? "افتحي خطة التطوير" : "Open improvement plan"}<ChevronRight size={16} /></button></section>}
      </div>
    )

    if (active === "roadmap") {
      const progress = Math.round((modulesDone.filter(Boolean).length / modulesDone.length) * 100)
      return <div className="view-stack"><div className="page-intro"><div><p className="eyebrow">{t.selectedCareer}</p><h1>{t.roadmapTitle}</h1><p className="muted">{t.roadmapIntro}</p></div><span className="intro-icon"><BookOpen size={24} /></span></div><section className="panel roadmap-detail-panel"><div className="roadmap-detail-header"><div><span className="demo-tag inline-tag">{ar ? "خطة توضيحية" : "SAMPLE ROADMAP"}</span><h2>{career || t.noCareer}</h2><p className="muted">{t.resources}: {t.resourceList}</p></div><div className="roadmap-progress-ring"><strong>{progress}%</strong><span>{ar ? "مكتمل" : "complete"}</span></div></div><div className="goal-track roadmap-wide-track"><span style={{ width: `${progress}%` }} /></div><div className="roadmap-modules">{t.roadmapModules.map((module, index) => <article className={`roadmap-module ${modulesDone[index] ? "module-complete" : ""}`} key={module}><button className="module-toggle" aria-label={`${modulesDone[index] ? t.completed : t.finish}: ${module}`} onClick={() => toggleModule(index)}>{modulesDone[index] ? <Check size={16} /> : <span>{index + 1}</span>}</button><div><h3>{module}</h3><p>{ar ? "فيديو قصير · تمرين عملي · اختبار مهارات" : "Short video · hands-on exercise · skill check"}</p></div><button className="button button-quiet module-action" onClick={() => toggleModule(index)}>{modulesDone[index] ? t.completed : t.finish}</button></article>)}</div><div className="challenge-inline"><div className="mini-icon"><Code2 size={20} /></div><div><strong>{t.challenge}</strong><p className="muted">{ar ? "اختبار قصير مع تلميحات ونقاط خبرة." : "A short practice puzzle with hints and XP."}</p></div><button className="button button-secondary" onClick={openChallenge}>{ar ? "ابدئي" : "Start"}<ChevronRight size={15} /></button></div></section></div>
    }

    if (active === "leaderboard") return <div className="view-stack"><div className="page-intro"><div><p className="eyebrow">{ar ? "تقدم مشترك، مجتمع داعم" : "SHARED PROGRESS, SUPPORTIVE COMMUNITY"}</p><h1>{t.leaderboardTitle}</h1><p className="muted">{t.leaderboardIntro}</p></div><span className="intro-icon"><Trophy size={24} /></span></div><section className="panel leaderboard-panel"><div className="panel-heading"><div><p className="eyebrow">{ar ? "ترتيب المجتمع" : "COMMUNITY RANKINGS"}</p><h2>{weeklyBoard ? t.weekly : t.allTime}</h2></div><div className="segmented-control"><button className={weeklyBoard ? "active" : ""} onClick={() => setWeeklyBoard(true)}>{t.weekly}</button><button className={!weeklyBoard ? "active" : ""} onClick={() => setWeeklyBoard(false)}>{t.allTime}</button></div></div><div className="leaderboard-table"><div className="leaderboard-table-head"><span>{t.position}</span><span>{t.learner}</span><span>{t.points}</span><span>{t.streak}</span></div>{leaderboard.map((person, index) => <div className={`leaderboard-row ${person.current ? "current-user-row" : ""}`} key={person.name}><strong className="leader-rank">{index + 1}</strong><div className="leader-person"><span className="leader-avatar">{person.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><span><strong>{person.current ? t.yours : person.name}</strong><small>{ar ? "تعلّم تقني" : person.role}</small></span></div><strong>{Math.max(0, person.xp + (weeklyBoard ? -900 : 0)).toLocaleString()}</strong><span className="leader-streak"><Flame size={14} />{person.streak}</span></div>)}</div><div className="next-rank-note"><span className="note-icon"><Award size={16} /></span>{t.nextRank}</div></section></div>

    if (active !== "profile") return null
    return <div className="view-stack"><div className="page-intro"><div><p className="eyebrow">{ar ? "ملفك في فين لوب" : "YOUR FEYNLOOP PROFILE"}</p><h1>{t.profileTitle}</h1><p className="muted">{t.profileIntro}</p></div><span className="intro-icon"><CircleUserRound size={24} /></span></div><form className="panel profile-form" onSubmit={saveProfile}><label className="form-field"><span>{t.fullName}</span><input value={profileName} onChange={(event) => { setProfileName(event.target.value); setProfileSaved(false) }} required /></label><label className="form-field"><span>{t.goal}</span><select value={profileGoal} onChange={(event) => { setProfileGoal(event.target.value); setProfileSaved(false) }}><option>Data Engineer</option><option>Data Analyst</option><option>Backend Developer</option><option>AI / ML Engineer</option><option>Cybersecurity Analyst</option></select></label><label className="form-field"><span>{t.interests}</span><input defaultValue="SQL, Python, data systems" /></label><div className="profile-form-footer"><button className="button button-primary" type="submit">{t.save}<Check size={16} /></button>{profileSaved && <span className="saved-message" role="status">{t.saved}</span>}</div></form></div>
  }

  return (
    <>
      <div hidden={appEntered}>
        <PublicHome lang={lang} onLanguageChange={() => setLang(ar ? "en" : "ar")} onStartJourney={startJourney} />
      </div>
      <div hidden={!appEntered}>
    <div className="app-shell" dir={ar ? "rtl" : "ltr"} lang={lang}>
      <aside className={`app-sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup"><span className="brand-mark" aria-hidden="true"><span /><span /></span><span className="brand-name">feyn<span>loop</span></span><button className="mobile-close icon-button" aria-label={t.closeMenu} onClick={() => setMobileNavOpen(false)}><X size={17} /></button></div>
        <div className="sidebar-user"><span className="user-avatar">SA</span><span><strong>{t.profileName}</strong><small>{t.member}</small></span><ChevronRight className="user-chevron" size={15} /></div>
        <nav className="side-navigation" aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
          <p className="nav-group-label">{t.workspace}</p>
          {navItems.slice(0, 1).map((item) => <NavButton key={item.id} item={item} active={active === item.id} onClick={() => navigate(item.id)} />)}
          <p className="nav-group-label">{t.learning}</p>
          {navItems.slice(1, 4).map((item) => <NavButton key={item.id} item={item} active={active === item.id} onClick={() => navigate(item.id)} />)}
          <p className="nav-group-label">{t.community}</p>
          {navItems.slice(4, 5).map((item) => <NavButton key={item.id} item={item} active={active === item.id} onClick={() => navigate(item.id)} />)}
          <p className="nav-group-label">{t.profileGroup}</p>
          {navItems.slice(5).map((item) => <NavButton key={item.id} item={item} active={active === item.id} onClick={() => navigate(item.id)} />)}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-demo"><span className="demo-tag inline-tag"><Sparkles size={11} />{t.demo}</span><p>{t.demoText}</p></div>
        <button className="sidebar-account" onClick={() => navigate("profile")}><span className="account-dot"><LogOut size={15} /></span><span>{t.signOut}</span><ChevronRight size={14} /></button>
      </aside>
      {mobileNavOpen && <button className="sidebar-scrim" aria-label={t.closeMenu} onClick={() => setMobileNavOpen(false)} />}

      <div className="app-main">
        <header className="topbar"><button className="mobile-menu icon-button" aria-label={t.menu} onClick={() => setMobileNavOpen(true)}><Menu size={20} /></button><div className="breadcrumbs"><button className="back-button" onClick={goBack}><ArrowLeft size={15} />{sectionHistory.length ? t.back : (ar ? "العودة لاختيار المسار" : "Back to Choose Your Path")}</button><span className="breadcrumb-current">{currentLabel}</span></div><div className="topbar-actions"><span className="topbar-streak"><Flame size={15} />{streak}</span><button className="language-switch" onClick={() => setLang(ar ? "en" : "ar")} aria-label={t.languageLabel}><Globe2 size={16} /><span>{t.switchLanguage}</span></button><button className="topbar-avatar" onClick={() => navigate("profile")} aria-label={t.profile}><span>SA</span></button></div></header>
        <main className="page-content"><div hidden={active !== "discover"}><DiscoverView lang={lang} onChallenge={openChallenge} onChooseCareer={(nextCareer) => { setCareer(nextCareer); navigate("roadmap") }} /></div><div hidden={active === "discover"}>{renderActiveSection()}</div></main>
        <footer className="app-footer"><span>© 2025 FeynLoop</span><span>{ar ? "تعلّم على مهل. تقدّم بثبات." : "Learn at your pace. Grow with purpose."}</span></footer>
      </div>

      {challengeOpen && <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setChallengeOpen(false) }}><section className="challenge-dialog" role="dialog" aria-modal="true" aria-labelledby="challenge-title"><div className="dialog-header"><span className="challenge-dialog-icon"><Code2 size={20} /></span><button className="icon-button" onClick={() => setChallengeOpen(false)} aria-label={t.close}><X size={18} /></button></div><p className="eyebrow">{t.challengeEyebrow}</p><h2 id="challenge-title">{t.challengeTitle}</h2><p className="challenge-question">{t.challengePrompt}</p><div className="challenge-options">{challengeAnswers.map((option, index) => <button key={option} className={`challenge-option ${answer === index ? "selected" : ""} ${answerChecked && index === 0 ? "answer-correct" : ""} ${answerChecked && answer === index && index !== 0 ? "answer-wrong" : ""}`} onClick={() => { if (!answerChecked) setAnswer(index) }}><span className="answer-radio">{answer === index && <span />}</span><code>{option}</code></button>)}</div>{hintOpen && <p className="hint-message"><Lightbulb size={15} />{t.hint}</p>}{answerChecked && <p className={`challenge-feedback ${answer === 0 ? "feedback-correct" : "feedback-wrong"}`} role="status">{answer === 0 ? (challengeSolved ? t.challengeAgain : t.reward) : t.incorrect}</p>}<div className="dialog-actions"><button className="button button-quiet" onClick={() => setHintOpen(true)}><Lightbulb size={15} />{t.hintButton}</button><button className="button button-primary" disabled={answer === null || answerChecked} onClick={submitChallenge}>{t.checkAnswer}<ArrowRight size={15} /></button></div></section></div>}
    </div>
      </div>
    </>
  )
}

function NavButton({ item, active, onClick }: { item: NavItem; active: boolean; onClick: () => void }) {
  const Icon = item.icon
  return <button className={`nav-item ${active ? "nav-item-active" : ""}`} aria-current={active ? "page" : undefined} onClick={onClick}><Icon size={18} /><span>{item.label}</span>{active && <span className="nav-indicator" />}</button>
}
