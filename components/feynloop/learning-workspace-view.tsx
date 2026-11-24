"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import useSWR from "swr"
import {
  ArrowUpRight, Bookmark, BookOpen, BriefcaseBusiness, Check, CircleAlert,
  ExternalLink, GraduationCap, LoaderCircle, LockKeyhole, MessageCircle,
  Plus, Save, Sparkles, Trash2, PlayCircle,
} from "lucide-react"
import type { CareerRole, LearningResource } from "@/lib/learning/resources"
import { CAREER_ROLES, LEARNING_RESOURCES } from "@/lib/learning/resources"
import type { Language, Section } from "./types"

type LearningSection = Extract<Section, "roadmap" | "resources" | "portfolio" | "mentor" | "profile">
type Profile = { careerGoal: string; interests: string[]; skills: string[]; xp: number; streakCurrent: number; streakBest: number }
type ProgressItem = { resourceId: string; status: "in_progress" | "completed"; percentComplete: number; lastPosition: string | null }
type Project = { projectId: string; title: string; description: string; technologies: string[]; status: "planned" | "in_progress" | "completed" }
type LearningPayload = {
  authenticated: boolean
  user: { name: string; email: string } | null
  isPremium: boolean
  profile: Profile | null
  bookmarks: string[]
  progress: ProgressItem[]
  projects: Project[]
  limits: { bookmarks: number; trackedResources: number; portfolioProjects: number }
}
type MentorPayload = {
  authenticated: boolean
  isPremium: boolean
  messages: { id: string; role: "user" | "assistant"; content: string; createdAt: string }[]
  dailyLimit: number
  remaining: number
}

const fetchJson = async <T,>(url: string): Promise<T> => {
  const response = await fetch(url, { cache: "no-store" })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.error || "This section is temporarily unavailable.")
  return payload as T
}

async function saveLearning(input: Record<string, unknown>) {
  const response = await fetch("/api/learning", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.error || "That change could not be saved.")
  return payload
}

const titles = {
  en: {
    resources: { eyebrow: "LEARN AT YOUR PACE", title: "Learning library", intro: "A focused collection of trusted resources, matched to your career direction." },
    roadmap: { eyebrow: "YOUR NEXT STEPS", title: "Your learning roadmap", intro: "A practical sequence for your selected career, with progress saved as you go." },
    portfolio: { eyebrow: "SHOW WHAT YOU CAN DO", title: "Project portfolio", intro: "Turn each learning milestone into a project you can explain and share." },
    profile: { eyebrow: "MAKE IT YOURS", title: "Your learning profile", intro: "Choose a direction and interests so your learning space can meet you where you are." },
    mentor: { eyebrow: "A THOUGHTFUL NEXT STEP", title: "Learning mentor", intro: "Ask about a concept, a project decision, or how to keep moving through a skill gap." },
    recommended: "Recommended path", allRoles: "All career paths", provider: "Source", minutes: "min", free: "FREE", premium: "PREMIUM", open: "Open resource", bookmark: "Save", saved: "Saved", markDone: "Mark complete", completed: "Completed", inProgress: "In progress", unlock: "Unlock with Premium", signIn: "Sign in to save your profile and learning progress", profileSaved: "Your learning profile is up to date.", saveProfile: "Save my learning profile", goal: "Career direction", interests: "Topics I want to explore", interestsHint: "Separate topics with commas", limit: "Free plan limits", bookmarksLimit: "3 saved resources", progressLimit: "Track 3 resources", projectLimit: "2 portfolio projects", newProject: "Add a project", projectTitle: "Project title", projectDescription: "What are you building?", technologies: "Tools and skills", status: "Project status", planned: "Planned", building: "In progress", done: "Completed", saveProject: "Save project", edit: "Edit", remove: "Remove", noProjects: "Your portfolio starts with a small, practical project.", projectSaved: "Project saved.", premiumProject: "Free includes 2 projects. Premium includes unlimited projects.", resourceLimit: "Free tracks 3 resources. Premium unlocks full progress tracking.", bookmarkLimit: "Free saves 3 resources. Premium includes unlimited bookmarks.", secure: "Your progress and projects are saved to your account.", premiumLabel: "Premium member", freeLabel: "Free plan", mentorPlaceholder: "What are you learning or working through?", askMentor: "Ask the mentor", remaining: "messages left today", mentorPrivacy: "Your questions are saved to your account to continue the conversation. Avoid sharing sensitive personal information.", mentorEmpty: "Start with one question. The mentor will help you break it into a clear next step.", mentorSignIn: "Sign in to open your learning mentor", profileSignIn: "Sign in to save your learning profile", error: "Something went wrong. Please try again.", allComplete: "Nice work — your learning progress is saved.", guestLabel: "Preview mode", premiumUpsell: "See Free and Premium", backToApp: "Back to learning",
  },
  ar: {
    resources: { eyebrow: "تعلّم بإيقاعك", title: "مكتبة التعلّم", intro: "مجموعة مركزة من الموارد الموثوقة، ملائمة لاتجاهك المهني." },
    roadmap: { eyebrow: "خطواتك التالية", title: "خارطة تعلّمك", intro: "تسلسل عملي للمسار الذي اخترته، مع حفظ تقدمك خطوة بخطوة." },
    portfolio: { eyebrow: "أظهر ما يمكنك إنجازه", title: "ملف المشاريع", intro: "حوّل كل محطة تعليمية إلى مشروع يمكنك شرحه ومشاركته." },
    profile: { eyebrow: "اجعلها أقرب إليك", title: "ملفك التعليمي", intro: "اختر اتجاهاً واهتماماتك لتناسبك مساحة التعلّم." },
    mentor: { eyebrow: "خطوتك التالية", title: "مرشد التعلّم", intro: "اسأل عن مفهوم أو قرار في مشروع أو طريقة تجاوز فجوة مهارية." },
    recommended: "المسار المقترح", allRoles: "كل المسارات المهنية", provider: "المصدر", minutes: "دقيقة", free: "مجاني", premium: "بريميوم", open: "افتح المورد", bookmark: "حفظ", saved: "محفوظ", markDone: "تحديد كمكتمل", completed: "مكتمل", inProgress: "قيد التعلّم", unlock: "افتح مع بريميوم", signIn: "سجّل الدخول لحفظ ملفك وتقدمك التعليمي", profileSaved: "تم تحديث ملفك التعليمي.", saveProfile: "احفظ ملفي التعليمي", goal: "اتجاهك المهني", interests: "موضوعات أريد استكشافها", interestsHint: "افصل بين الموضوعات بفواصل", limit: "حدود الخطة المجانية", bookmarksLimit: "حفظ ٣ موارد", progressLimit: "تتبّع ٣ موارد", projectLimit: "مشروعان في ملف الأعمال", newProject: "أضف مشروعاً", projectTitle: "عنوان المشروع", projectDescription: "ماذا تبني؟", technologies: "الأدوات والمهارات", status: "حالة المشروع", planned: "مخطط له", building: "قيد التنفيذ", done: "مكتمل", saveProject: "احفظ المشروع", edit: "تعديل", remove: "حذف", noProjects: "ابدأ ملف أعمالك بمشروع عملي صغير.", projectSaved: "تم حفظ المشروع.", premiumProject: "تتضمن الخطة المجانية مشروعين، وتتيح بريميوم مشاريع بلا حد.", resourceLimit: "تتبع الخطة المجانية ٣ موارد، وتتيح بريميوم تتبعاً كاملاً.", bookmarkLimit: "تحفظ الخطة المجانية ٣ موارد، وتتيح بريميوم حفظاً بلا حد.", secure: "يُحفظ تقدمك ومشاريعك في حسابك.", premiumLabel: "عضوية بريميوم", freeLabel: "الخطة المجانية", mentorPlaceholder: "ما الذي تتعلمه أو تعمل عليه؟", askMentor: "اسأل المرشد", remaining: "رسائل متبقية اليوم", mentorPrivacy: "تُحفظ أسئلتك في حسابك لمتابعة الحوار. تجنب مشاركة معلومات شخصية حساسة.", mentorEmpty: "ابدأ بسؤال واحد، وسيساعدك المرشد على تحويله إلى خطوة تالية واضحة.", mentorSignIn: "سجّل الدخول لفتح مرشد التعلّم", profileSignIn: "سجّل الدخول لحفظ ملفك التعليمي", error: "حدث خطأ. حاول مرة أخرى.", allComplete: "أحسنت، تم حفظ تقدمك التعليمي.", guestLabel: "وضع المعاينة", premiumUpsell: "اطّلع على المجاني وبريميوم", backToApp: "العودة إلى التعلّم",
  },
} as const

const roleLabels: Record<Language, Record<CareerRole, string>> = {
  en: Object.fromEntries(CAREER_ROLES.map((role) => [role, role])) as Record<CareerRole, string>,
  ar: {
    "Data Engineer": "مهندس بيانات",
    "Data Analyst": "محلل بيانات",
    "Frontend Developer": "مطور واجهات أمامية",
    "UI/UX Designer": "مصمم واجهات وتجربة مستخدم",
    "Backend Developer": "مطور خلفية",
    "AI / ML Engineer": "مهندس ذكاء اصطناعي وتعلّم آلة",
    "Cybersecurity Analyst": "محلل أمن سيبراني",
  },
}

export function LearningWorkspaceView({ section, lang }: { section: LearningSection; lang: Language }) {
  const ar = lang === "ar"
  const t = titles[lang]
  const { data, error, isLoading, mutate } = useSWR<LearningPayload>("/api/learning", fetchJson)
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)

  const act = async (input: Record<string, unknown>, successMessage?: string): Promise<boolean> => {
    setBusy(true)
    setNotice("")
    try {
      await saveLearning(input)
      await mutate()
      setNotice(successMessage ?? t.allComplete)
      return true
    } catch (actionError) {
      setNotice(actionError instanceof Error ? actionError.message : t.error)
      return false
    } finally {
      setBusy(false)
    }
  }

  if (section === "mentor") return <MentorView lang={lang} />

  const heading = t[section]
  const goal = (data?.profile?.careerGoal || CAREER_ROLES[0]) as CareerRole
  const premium = data?.isPremium ?? false
  const lockedResource = (resource: LearningResource) => resource.premium && !premium
  const progressById = new Map((data?.progress ?? []).map((item) => [item.resourceId, item]))

  return (
    <div className="view-stack learning-workspace" dir={ar ? "rtl" : "ltr"}>
      <div className="page-intro">
        <div><p className="eyebrow">{heading.eyebrow}</p><h1>{heading.title}</h1><p className="muted">{heading.intro}</p></div>
        <span className="intro-icon">{section === "resources" ? <BookOpen size={23} /> : section === "portfolio" ? <BriefcaseBusiness size={23} /> : <GraduationCap size={23} />}</span>
      </div>
      {isLoading && <p className="learning-status" role="status"><LoaderCircle className="learning-spinner" size={16} />{ar ? "جارٍ تحميل مساحة التعلّم…" : "Loading your learning space…"}</p>}
      {error && <p className="learning-status is-error" role="alert"><CircleAlert size={16} />{t.error}</p>}
      {data && !data.authenticated && !isLoading && section !== "profile" && section !== "portfolio" && <section className="learning-signin-callout"><span className="learning-callout-icon"><LockKeyhole size={19} /></span><div><strong>{t.signIn}</strong><p>{t.secure}</p></div><Link className="button button-primary" href="/premium#premium-auth">{ar ? "تسجيل الدخول" : "Sign in"}<ArrowUpRight size={15} /></Link></section>}
      {data?.authenticated && <div className="learning-membership-strip"><span className={`learning-membership-icon ${premium ? "is-premium" : ""}`}>{premium ? <Sparkles size={15} /> : <GraduationCap size={15} />}</span><span>{premium ? t.premiumLabel : t.freeLabel}</span><Link href="/premium" className="learning-upgrade-link">{t.premiumUpsell}<ArrowUpRight size={14} /></Link></div>}
      {notice && <p className="learning-status" role="status">{notice}</p>}

      {section === "resources" && <section className="learning-content-grid">
        <div className="learning-resource-heading"><div><p className="eyebrow">{t.recommended}</p><h2>{roleLabels[lang][goal]}</h2></div><Link href="/premium" className="learning-upgrade-link">{t.premiumUpsell}<ArrowUpRight size={14} /></Link></div>
        <div className="learning-resource-grid">
          {LEARNING_RESOURCES.filter((resource) => resource.role === goal).map((resource) => {
            const progress = progressById.get(resource.id)
            const bookmarked = data?.bookmarks.includes(resource.id) ?? false
            const locked = lockedResource(resource)
            return <article className={`learning-resource-card ${locked ? "is-locked" : ""}`} key={resource.id}>
              <div className="learning-resource-topline"><span className={`learning-plan-tag ${resource.premium ? "premium" : "free"}`}>{resource.premium ? t.premium : t.free}</span><span className="learning-duration">{resource.minutes} {t.minutes}</span></div>
              <span className="learning-provider">{t.provider} · {resource.provider}</span>
              <h3>{resource.title[lang]}</h3><p>{resource.description[lang]}</p>
              {progress && <span className={`learning-progress-label ${progress.status === "completed" ? "is-complete" : ""}`}>{progress.status === "completed" ? <Check size={14} /> : <BookOpen size={14} />}{progress.status === "completed" ? t.completed : t.inProgress}</span>}
              <div className="learning-resource-actions">
                {locked ? <Link className="button button-primary" href="/premium">{t.unlock}<LockKeyhole size={14} /></Link> : <a className="button button-secondary" href={resource.url} target="_blank" rel="noopener noreferrer">{t.open}<ExternalLink size={14} /></a>}
                {!locked && data?.authenticated && (premium || bookmarked || data.bookmarks.length < data.limits.bookmarks) && <button className={`learning-icon-action ${bookmarked ? "is-active" : ""}`} type="button" aria-label={`${bookmarked ? t.saved : t.bookmark}: ${resource.title[lang]}`} title={bookmarked ? t.saved : t.bookmark} disabled={busy} onClick={() => void act({ action: "bookmark", resourceId: resource.id, bookmarked: !bookmarked })}><Bookmark size={16} fill={bookmarked ? "currentColor" : "none"} /></button>}
                {!locked && data?.authenticated && !premium && !bookmarked && data.bookmarks.length >= data.limits.bookmarks && <Link className="learning-complete-button" href="/premium">{t.premiumUpsell}<LockKeyhole size={14} /></Link>}
                {!locked && data?.authenticated && progress?.status !== "completed" && (!data.progress.length || premium || Boolean(progress) || data.progress.length < data.limits.trackedResources) && <button className="learning-complete-button" type="button" disabled={busy} onClick={() => void act({ action: "progress", resourceId: resource.id, status: "completed", percentComplete: 100 })}>{t.markDone}<Check size={14} /></button>}
                {!locked && data?.authenticated && progress?.status !== "completed" && !premium && !progress && data.progress.length >= data.limits.trackedResources && <Link className="learning-complete-button" href="/premium">{t.premiumUpsell}<LockKeyhole size={14} /></Link>}
              </div>
            </article>
          })}
        </div>
        {!premium && <p className="learning-limit-note"><LockKeyhole size={15} />{t.bookmarkLimit} · {t.resourceLimit}</p>}
      </section>}

      {section === "roadmap" && <RoadmapPanel data={data} lang={lang} onSave={act} busy={busy} />}
      {section === "profile" && <ProfilePanel data={data} lang={lang} onSave={act} busy={busy} />}
      {section === "portfolio" && <PortfolioPanel data={data} lang={lang} onSave={act} busy={busy} />}
    </div>
  )
}

type CuratedLink = { title: string; provider: string; url: string; duration: string; description?: string; price?: string }
const roadmapRecommendations: Record<CareerRole, { free: CuratedLink[]; premium: CuratedLink[] }> = {
  "Data Engineer": {
    free: [
      { title: "Python Ultimate Course", provider: "Data With Baraa · Free learning resource", url: "https://docs.python.org/3/tutorial/", duration: "Beginner · 13-hour course" },
      { title: "SQL Tutorial for Beginners", provider: "Alex The Analyst · Free learning resource", url: "https://sqlbolt.com/", duration: "Beginner · self-paced resource" },
      { title: "Apache Airflow tutorials", provider: "Astronomer · Free learning resource", url: "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/", duration: "Intermediate · tutorials" },
    ],
    premium: [
      { title: "Python for Everybody Specialization", provider: "University of Michigan · Coursera", url: "https://www.coursera.org/specializations/python", duration: "Beginner · 5-course series" },
      { title: "IBM Data Engineering Professional Certificate", provider: "IBM · Coursera", url: "https://www.coursera.org/professional-certificates/ibm-data-engineer", duration: "Beginner · 16-course series" },
      { title: "Data Engineering with Apache Airflow", provider: "DataCamp", url: "https://www.datacamp.com/courses/introduction-to-apache-airflow-in-python", duration: "Intermediate · self-paced" },
    ],
  },
  "Data Analyst": {
    free: [
      { title: "SQL tutorials and projects", provider: "Alex The Analyst · Free learning resource", url: "https://sqlbolt.com/", duration: "Beginner · self-paced resource" },
      { title: "Pandas tutorials", provider: "Corey Schafer · Free learning resource", url: "https://pandas.pydata.org/docs/user_guide/", duration: "Beginner · self-paced resource" },
      { title: "Tableau training", provider: "Tableau · Free learning resource", url: "https://www.tableau.com/learn/training", duration: "Intermediate · self-paced resource" },
    ],
    premium: [
      { title: "Google Data Analytics Professional Certificate", provider: "Google · Coursera", url: "https://www.coursera.org/professional-certificates/google-data-analytics", duration: "Beginner · 8-course series" },
      { title: "Data Analyst in Python", provider: "DataCamp", url: "https://www.datacamp.com/tracks/data-analyst-in-python", duration: "Beginner · career track" },
      { title: "Tableau Fundamentals", provider: "Coursera", url: "https://www.coursera.org/learn/data-visualization-tableau", duration: "Intermediate · project-based" },
    ],
  },
  "Frontend Developer": {
    free: [
      { title: "MDN Learn Web Development", provider: "MDN Web Docs · Free learning resource", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development", duration: "Beginner · self-paced resource" },
      { title: "Learn React", provider: "React · Free learning resource", url: "https://react.dev/learn", duration: "Beginner · interactive guide" },
      { title: "web.dev design foundations", provider: "web.dev · Free learning resource", url: "https://web.dev/learn/design/", duration: "Beginner · self-paced resource" },
    ],
    premium: [
      { title: "Meta Front-End Developer Certificate", provider: "Meta · Coursera", url: "https://www.coursera.org/professional-certificates/meta-front-end-developer", duration: "Beginner · 9-course series" },
      { title: "Front-End Web Development", provider: "The Hong Kong University of Science and Technology · Coursera", url: "https://www.coursera.org/specializations/full-stack-react", duration: "Intermediate · project-based" },
      { title: "Responsive Web Design", provider: "freeCodeCamp", url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/", duration: "Beginner · hands-on curriculum" },
    ],
  },
  "UI/UX Designer": {
    free: [
      { title: "Get started with Figma", provider: "Figma Learn · Free learning resource", url: "https://help.figma.com/hc/en-us/categories/360002042553-Get-started", duration: "Beginner · self-paced resource" },
      { title: "Material Design foundations", provider: "Material Design · Free learning resource", url: "https://m3.material.io/foundations", duration: "Beginner · design guidance" },
      { title: "Laws of UX", provider: "Laws of UX · Free learning resource", url: "https://lawsofux.com/", duration: "Beginner · reference guide" },
    ],
    premium: [
      { title: "Google UX Design Certificate", provider: "Google · Coursera", url: "https://www.coursera.org/professional-certificates/google-ux-design", duration: "Beginner · 8-course series" },
      { title: "UX Design Institute resources", provider: "UX Design Institute", url: "https://www.uxdesigninstitute.com/blog/", duration: "Beginner · guided articles" },
      { title: "Interaction Design Foundation courses", provider: "Interaction Design Foundation", url: "https://www.interaction-design.org/courses", duration: "Beginner to advanced · courses" },
    ],
  },
  "Backend Developer": {
    free: [
      { title: "Node.js tutorials", provider: "Node.js · Free learning resource", url: "https://nodejs.org/en/learn", duration: "Beginner · self-paced resource" },
      { title: "HTTP and web fundamentals", provider: "Traversy Media · Free learning resource", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview", duration: "Beginner · self-paced resource" },
      { title: "Docker tutorials", provider: "Docker · Free learning resource", url: "https://docs.docker.com/get-started/", duration: "Intermediate · self-paced resource" },
    ],
    premium: [
      { title: "The Complete Node.js Developer Course", provider: "Andrew Mead · Udemy", url: "https://www.udemy.com/course/the-complete-nodejs-developer-course-2/", duration: "Beginner to advanced · project-based" },
      { title: "Server-side Development with NodeJS", provider: "The Hong Kong University of Science and Technology · Coursera", url: "https://www.coursera.org/learn/server-side-nodejs", duration: "Intermediate · project-based" },
      { title: "Docker and Kubernetes: The Complete Guide", provider: "Stephen Grider · Udemy", url: "https://www.udemy.com/course/docker-and-kubernetes-the-complete-guide/", duration: "Intermediate · hands-on" },
    ],
  },
  "AI / ML Engineer": {
    free: [
      { title: "Python Ultimate Course", provider: "Data With Baraa · Free learning resource", url: "https://docs.python.org/3/tutorial/", duration: "Beginner · 13-hour course" },
      { title: "Machine learning tutorials", provider: "StatQuest · Free learning resource", url: "https://scikit-learn.org/stable/tutorial/index.html", duration: "Beginner · self-paced resource" },
      { title: "Hugging Face course lessons", provider: "Hugging Face · Free learning resource", url: "https://huggingface.co/learn", duration: "Advanced · self-paced resource" },
    ],
    premium: [
      { title: "Python for Everybody Specialization", provider: "University of Michigan · Coursera", url: "https://www.coursera.org/specializations/python", duration: "Beginner · 5-course series" },
      { title: "Machine Learning Specialization", provider: "DeepLearning.AI & Stanford · Coursera", url: "https://www.coursera.org/specializations/machine-learning-introduction", duration: "Beginner · 3-course series" },
      { title: "Deep Learning Specialization", provider: "DeepLearning.AI · Coursera", url: "https://www.coursera.org/specializations/deep-learning", duration: "Intermediate · 5-course series" },
    ],
  },
  "Cybersecurity Analyst": {
    free: [
      { title: "Web security academy lessons", provider: "PortSwigger · Free learning resource", url: "https://portswigger.net/web-security", duration: "Beginner · self-paced resource" },
      { title: "Web security labs and walkthroughs", provider: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security", duration: "Beginner to advanced · free labs" },
      { title: "Cybersecurity fundamentals", provider: "Professor Messer · Free learning resource", url: "https://owasp.org/www-project-top-ten/", duration: "Beginner · self-paced resource" },
    ],
    premium: [
      { title: "Google Cybersecurity Professional Certificate", provider: "Google · Coursera", url: "https://www.coursera.org/professional-certificates/google-cybersecurity", duration: "Beginner · 8-course series" },
      { title: "CompTIA Security+ (SY0-701) Complete Course", provider: "Jason Dion · Udemy", url: "https://www.udemy.com/course/securityplus/", duration: "Beginner · exam preparation" },
      { title: "IBM Cybersecurity Analyst Professional Certificate", provider: "IBM · Coursera", url: "https://www.coursera.org/professional-certificates/ibm-cybersecurity-analyst", duration: "Beginner · 8-course series" },
    ],
  },
}

function RoadmapPanel({ data, lang, onSave, busy }: {
  data: LearningPayload | undefined
  lang: Language
  onSave: (input: Record<string, unknown>, successMessage?: string) => Promise<boolean>
  busy: boolean
}) {
  const ar = lang === "ar"
  const t = titles[lang]
  const goal = (data?.profile?.careerGoal || CAREER_ROLES[0]) as CareerRole
  const resources = LEARNING_RESOURCES.filter((resource) => resource.role === goal)
  const progressById = new Map((data?.progress ?? []).map((item) => [item.resourceId, item]))
  const completedCount = resources.filter((resource) => progressById.get(resource.id)?.status === "completed").length
  const progressValue = resources.length ? Math.round((completedCount / resources.length) * 100) : 0
  const interests = data?.profile?.interests ?? []

  return <section className="panel career-roadmap-panel">
    <div className="career-roadmap-summary"><div><p className="eyebrow">{ar ? "اتجاهك المختار" : "YOUR SELECTED DIRECTION"}</p><h2>{roleLabels[lang][goal]}</h2><p>{ar ? "تتدرج هذه الخطوات من الأساسيات إلى تطبيق عملي." : "Move from foundations toward a practical, portfolio-ready application."}</p></div><div className="roadmap-progress-ring"><strong>{progressValue}%</strong><span>{ar ? "مكتمل" : "complete"}</span></div></div>
    {interests.length > 0 && <div className="career-roadmap-interests"><span>{ar ? "اهتماماتك" : "Your interests"}</span>{interests.map((interest) => <span key={interest}>{interest}</span>)}</div>}
    <div className="goal-track roadmap-wide-track" role="progressbar" aria-label={ar ? "تقدم خارطة التعلّم" : "Roadmap progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressValue}><span style={{ width: `${progressValue}%` }} /></div>
    <ol className="career-roadmap-list">
      {resources.map((resource, index) => {
        const progress = progressById.get(resource.id)
        const locked = resource.premium && !data?.isPremium
        const trackingLimitReached = Boolean(data?.authenticated && !data.isPremium && !progress && (data.progress.length >= data.limits.trackedResources))
        return <li className={`career-roadmap-step ${progress?.status === "completed" ? "is-complete" : ""}`} key={resource.id}>
          <span className="career-roadmap-number">{progress?.status === "completed" ? <Check size={15} /> : index + 1}</span>
          <div className="career-roadmap-step-copy"><span className="learning-provider">{ar ? `الخطوة ${index + 1}` : `STEP ${index + 1}`} · {resource.minutes} {t.minutes}</span><h3>{resource.title[lang]}</h3><p>{resource.description[lang]}</p><div className="portfolio-tech-list"><span>{resource.provider}</span><span className={`learning-plan-tag ${resource.premium ? "premium" : "free"}`}>{resource.premium ? t.premium : t.free}</span></div></div>
          <div className="career-roadmap-curated" aria-label={ar ? "موارد تعلّم موصى بها" : "Recommended learning resources"}>
            {(["free", "premium"] as const).map((kind) => {
              const item = roadmapRecommendations[goal][kind][index % roadmapRecommendations[goal][kind].length]
              return               <article className={`career-learning-card ${kind}`} key={kind}>
                <div className="career-learning-card-heading"><span>{kind === "free" ? <PlayCircle aria-hidden="true" /> : <GraduationCap aria-hidden="true" />}{ar ? (kind === "free" ? "موارد مجانية" : "دورة مدفوعة اختيارية") : (kind === "free" ? "Free resources" : "Optional paid course")}</span><small>{item.duration}</small></div>
                <strong>{item.title}</strong><span className="career-learning-provider">{item.provider}</span>
                <p>{item.description ?? (kind === "free" ? (ar ? "مادة مجانية لبناء المهارات الأساسية لهذه المرحلة." : "Free learning material for the skills in this stage.") : (ar ? "مسار منظم مع محتوى تطبيقي. تحقق من السعر الحالي لدى المزود." : "Structured learning with guided practice. Check current pricing with the provider."))}</p>
                {kind === "premium" && <small>{ar ? "السعر: تحقق من السعر الحالي" : `Price: ${item.price ?? "Check current pricing"}`}</small>}
                <a href={item.url} target="_blank" rel="noopener noreferrer">{ar ? (kind === "free" ? "ابدأ التعلّم" : "عرض الدورة") : (kind === "free" ? "Start learning" : "View course")}<ExternalLink aria-hidden="true" /></a>
              </article>
            })}
          </div>
          <div className="career-roadmap-step-actions">
            {locked || trackingLimitReached ? <Link className="button button-outline" href="/premium">{locked ? t.unlock : t.premiumUpsell}<LockKeyhole size={14} /></Link> : <a className="button button-secondary" href={resource.url} target="_blank" rel="noopener noreferrer">{t.open}<ExternalLink size={14} /></a>}
            {data?.authenticated && !locked && !trackingLimitReached && progress?.status !== "completed" && <button className="learning-complete-button" type="button" disabled={busy} onClick={() => void onSave({ action: "progress", resourceId: resource.id, status: "completed", percentComplete: 100 }, t.allComplete)}>{t.markDone}<Check size={14} /></button>}
          </div>
        </li>
      })}
    </ol>
    {!data?.isPremium && <Link className="portfolio-upgrade-card" href="/premium"><Sparkles size={16} /><span>{ar ? "افتح جميع موارد المسار وتتبع تقدمك بلا حدود مع بريميوم." : "Unlock every role resource and full progress tracking with Premium."}</span><ArrowUpRight size={15} /></Link>}
  </section>
}


function ProfilePanel({ data, lang, onSave, busy }: {
  data: LearningPayload | undefined
  lang: Language
  onSave: (input: Record<string, unknown>, successMessage?: string) => Promise<boolean>
  busy: boolean
}) {
  const ar = lang === "ar"
  const t = titles[lang]
  const [careerGoal, setCareerGoal] = useState<CareerRole>(CAREER_ROLES[0])
  const [interestsText, setInterestsText] = useState("")
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!data?.profile) return
    if (CAREER_ROLES.includes(data.profile.careerGoal as CareerRole)) setCareerGoal(data.profile.careerGoal as CareerRole)
    setInterestsText(data.profile.interests.join(", "))
  }, [data?.profile])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const didSave = await onSave({
      action: "save-profile",
      careerGoal,
      interests: interestsText.split(",").map((interest) => interest.trim()).filter(Boolean).slice(0, 8),
    }, t.profileSaved)
    setSaved(didSave)
  }

  return <section className="panel learning-profile-panel">
    <div className="learning-panel-heading"><span className="learning-feature-icon"><GraduationCap size={20} /></span><div><p className="eyebrow">{ar ? "توصياتك" : "YOUR RECOMMENDATIONS"}</p><h2>{ar ? "ما الذي تود استكشافه؟" : "What would you like to explore?"}</h2></div></div>
    {data?.authenticated ? <form className="learning-profile-form" onSubmit={submit}>
      <label className="form-field"><span>{t.goal}</span><select value={careerGoal} onChange={(event) => { setCareerGoal(event.target.value as CareerRole); setSaved(false) }}>{CAREER_ROLES.map((role) => <option key={role} value={role}>{roleLabels[lang][role]}</option>)}</select></label>
      <label className="form-field"><span>{t.interests}</span><input value={interestsText} onChange={(event) => { setInterestsText(event.target.value); setSaved(false) }} maxLength={360} placeholder={t.interestsHint} /></label>
      <div className="learning-profile-footer"><p>{t.secure}</p><button className="button button-primary" type="submit" disabled={busy}><Save size={15} />{t.saveProfile}</button></div>
      {saved && <p className="learning-status is-success" role="status"><Check size={15} />{t.profileSaved}</p>}
    </form> : <div className="learning-locked-note"><p>{t.profileSignIn}</p><Link className="button button-primary" href="/premium#premium-auth">{ar ? "تسجيل الدخول" : "Sign in"}<ArrowUpRight size={14} /></Link></div>}
  </section>
}

function PortfolioPanel({ data, lang, onSave, busy }: {
  data: LearningPayload | undefined
  lang: Language
  onSave: (input: Record<string, unknown>, successMessage?: string) => Promise<boolean>
  busy: boolean
}) {
  const ar = lang === "ar"
  const t = titles[lang]
  const [projectId, setProjectId] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [technologies, setTechnologies] = useState("")
  const [status, setStatus] = useState<Project["status"]>("planned")
  const [notice, setNotice] = useState("")
  const projects = data?.projects ?? []
  const limitReached = !data?.isPremium && projects.length >= (data?.limits.portfolioProjects ?? 2) && !projectId

  const clearForm = () => {
    setProjectId("")
    setTitle("")
    setDescription("")
    setTechnologies("")
    setStatus("planned")
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const didSave = await onSave({
      action: "save-project",
      projectId: projectId || crypto.randomUUID(),
      title,
      description,
      technologies: technologies.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 8),
      status,
    }, t.projectSaved)
    if (didSave) clearForm()
  }

  const edit = (project: Project) => {
    setProjectId(project.projectId)
    setTitle(project.title)
    setDescription(project.description)
    setTechnologies(project.technologies.join(", "))
    setStatus(project.status)
  }

  return <div className="portfolio-layout">
    <section className="panel portfolio-form-panel">
      <div className="learning-panel-heading"><span className="learning-feature-icon"><BriefcaseBusiness size={20} /></span><div><p className="eyebrow">{ar ? "خطوتك التالية" : "YOUR NEXT MILESTONE"}</p><h2>{projectId ? (ar ? "تحديث المشروع" : "Update your project") : t.newProject}</h2></div></div>
      {data?.authenticated ? <form className="learning-profile-form" onSubmit={submit}>
        <label className="form-field"><span>{t.projectTitle}</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required minLength={2} /></label>
        <label className="form-field"><span>{t.projectDescription}</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} maxLength={800} /></label>
        <label className="form-field"><span>{t.technologies}</span><input value={technologies} onChange={(event) => setTechnologies(event.target.value)} maxLength={240} placeholder="Python, SQL, …" /></label>
        <label className="form-field"><span>{t.status}</span><select value={status} onChange={(event) => setStatus(event.target.value as Project["status"])}><option value="planned">{t.planned}</option><option value="in_progress">{t.building}</option><option value="completed">{t.done}</option></select></label>
        {limitReached && <p className="learning-limit-note"><LockKeyhole size={15} />{t.premiumProject}</p>}
        {notice && <p className="learning-status" role="status">{notice}</p>}
        <div className="learning-profile-footer"><span>{projects.length} / {data?.isPremium ? "∞" : data?.limits.portfolioProjects ?? 2}</span><div className="portfolio-form-actions">{projectId && <button className="button button-outline" type="button" onClick={clearForm}>{ar ? "إلغاء" : "Cancel"}</button>}<button className="button button-primary" type="submit" disabled={busy || limitReached}><Save size={15} />{t.saveProject}</button></div></div>
      </form> : <div className="learning-locked-note"><p>{t.signIn}</p><Link className="button button-primary" href="/premium#premium-auth">{ar ? "تسجيل الدخول" : "Sign in"}<ArrowUpRight size={14} /></Link></div>}
    </section>
    <section className="portfolio-project-list" aria-label={ar ? "مشاريعك" : "Your projects"}>
      {projects.length === 0 ? <div className="panel portfolio-empty"><span className="learning-feature-icon"><Plus size={20} /></span><p>{t.noProjects}</p></div> : projects.map((project) => <article className="panel portfolio-project-card" key={project.projectId}>
        <div className="portfolio-project-heading"><span className={`portfolio-status-dot status-${project.status}`} /><span>{project.status === "planned" ? t.planned : project.status === "in_progress" ? t.building : t.done}</span><div className="portfolio-project-actions"><button className="learning-icon-action" type="button" aria-label={`${t.edit}: ${project.title}`} onClick={() => edit(project)}><Save size={15} /></button><button className="learning-icon-action is-danger" type="button" aria-label={`${t.remove}: ${project.title}`} onClick={() => void onSave({ action: "delete-project", projectId: project.projectId })}><Trash2 size={15} /></button></div></div>
        <h3>{project.title}</h3><p>{project.description || (ar ? "أضف وصفاً قصيراً لمشروعك." : "Add a short description of your project.")}</p>
        {project.technologies.length > 0 && <div className="portfolio-tech-list">{project.technologies.map((item) => <span key={item}>{item}</span>)}</div>}
      </article>)}
      {!data?.isPremium && <Link className="portfolio-upgrade-card" href="/premium"><Sparkles size={16} /><span>{t.premiumProject}</span><ArrowUpRight size={15} /></Link>}
    </section>
  </div>
}

function MentorView({ lang }: { lang: Language }) {
  const ar = lang === "ar"
  const t = titles[lang]
  const { data, error, isLoading, mutate } = useSWR<MentorPayload>("/api/mentor", fetchJson)
  const [prompt, setPrompt] = useState("")
  const [requestId, setRequestId] = useState<string | null>(null)
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!prompt.trim() || busy) return
    const activeRequestId = requestId ?? crypto.randomUUID()
    setRequestId(activeRequestId)
    setBusy(true)
    setNotice("")
    try {
      const response = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, language: lang, requestId: activeRequestId }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || t.error)
      setPrompt("")
      setRequestId(null)
      await mutate()
    } catch (sendError) {
      setNotice(sendError instanceof Error ? sendError.message : t.error)
    } finally {
      setBusy(false)
    }
  }

  return <div className="view-stack learning-mentor-view" dir={ar ? "rtl" : "ltr"}>
    <div className="page-intro"><div><p className="eyebrow">{t.mentor.eyebrow}</p><h1>{t.mentor.title}</h1><p className="muted">{t.mentor.intro}</p></div><span className="intro-icon"><MessageCircle size={23} /></span></div>
    {isLoading && <p className="learning-status" role="status"><LoaderCircle className="learning-spinner" size={16} />{ar ? "جارٍ تحميل المحادثة…" : "Loading your conversation…"}</p>}
    {error && <p className="learning-status is-error" role="alert">{t.error}</p>}
    {data && !data.authenticated && !isLoading && <section className="learning-signin-callout"><span className="learning-callout-icon"><LockKeyhole size={19} /></span><div><strong>{t.mentorSignIn}</strong><p>{t.secure}</p></div><Link className="button button-primary" href="/premium#premium-auth">{ar ? "تسجيل الدخول" : "Sign in"}<ArrowUpRight size={15} /></Link></section>}
    {data?.authenticated && <section className="panel mentor-panel">
      <div className="mentor-panel-heading"><div><span className="learning-feature-icon mentor-icon"><MessageCircle size={19} /></span><span><strong>{data.isPremium ? t.premiumLabel : t.freeLabel}</strong><small>{data.remaining} / {data.dailyLimit} {t.remaining}</small></span></div><Link href="/premium" className="learning-upgrade-link">{t.premiumUpsell}<ArrowUpRight size={14} /></Link></div>
      <div className="mentor-transcript" aria-live="polite">
        {!data.messages.length && <div className="mentor-empty-state"><span><Sparkles size={20} /></span><p>{t.mentorEmpty}</p></div>}
        {data.messages.map((message) => <article className={`mentor-message ${message.role === "user" ? "from-user" : "from-mentor"}`} key={message.id}><span>{message.role === "user" ? (ar ? "أنت" : "You") : (ar ? "مرشد MANARA TECH" : "MANARA TECH mentor")}</span><p>{message.content}</p></article>)}
        {busy && <p className="learning-status" role="status"><LoaderCircle className="learning-spinner" size={16} />{ar ? "يفكر المرشد في إجابة…" : "Your mentor is thinking…"}</p>}
      </div>
      <form className="mentor-composer" onSubmit={send}><label htmlFor="mentor-prompt" className="sr-only">{t.mentorPlaceholder}</label><textarea id="mentor-prompt" value={prompt} onChange={(event) => { const nextPrompt = event.target.value; setPrompt(nextPrompt); if (nextPrompt.trim() !== prompt.trim()) setRequestId(null) }} rows={3} maxLength={1200} placeholder={t.mentorPlaceholder} disabled={busy || data.remaining === 0} /><div className="mentor-composer-footer"><p>{t.mentorPrivacy}</p><button className="button button-primary" type="submit" disabled={busy || !prompt.trim() || data.remaining === 0}>{busy ? <LoaderCircle className="learning-spinner" size={15} /> : <MessageCircle size={15} />}{t.askMentor}</button></div></form>
      {notice && <p className="learning-status is-error" role="alert">{notice}</p>}
    </section>}
  </div>
}
