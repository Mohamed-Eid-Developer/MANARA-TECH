"use client"

import { useEffect, useRef, useState } from "react"
import useSWR from "swr"
import { ArrowLeft, ArrowRight, Check, CircleHelp, Compass, LoaderCircle, Rocket, Sparkles, Target } from "lucide-react"
import type { CareerAssessmentDraft, CareerDiscoveryResult, CareerDiscoveryState, DiscoveryQuestion, DiscoveryLanguage } from "@/lib/career-discovery-types"
import { CareerDiscoveryResults } from "./career-discovery-results"
import type { Language } from "./types"

type CareerHistory = {
  authenticated: boolean
  active: { role: string } | null
  history: { id: string; role: string; selectedAt: string; endedAt: string | null }[]
}

type StartedAssessment = {
  assessmentId: string | null
  currentIndex: number
  answers: Record<string, string>
  questions: DiscoveryQuestion[]
  persisted: boolean
  error?: string
}

type SaveState = "idle" | "saving" | "saved" | "error" | "session"

const copy = {
  en: {
    eyebrow: "A LITTLE CURIOSITY GOES A LONG WAY",
    title: "Discover your direction",
    intro: "A practical career discovery journey that looks at how you think and how you solve realistic problems.",
    tag: "12-question career discovery",
    startTitle: "Explore how you think",
    startBody: "Move through one mixed sequence of seven thinking scenarios and five practical challenges. No prior professional or coding experience is needed.",
    counts: "7 thinking scenarios",
    practicalCount: "5 practical challenges",
    time: "About 6 minutes · no timer",
    privacy: "Signed-in progress and answers save automatically and can be resumed. You can also complete the assessment as a guest; guest progress stays in this page session.",
    begin: "Begin assessment",
    startNew: "Start a new assessment",
    continue: "Continue saved assessment",
    continueLocal: "Continue assessment",
    savedAt: "Your saved progress: question",
    seeSaved: "View saved recommendations",
    loadingProgress: "Checking for saved assessment progress…",
    progressUnavailable: "Saved progress is temporarily unavailable. You can still start a new assessment.",
    question: "Question",
    of: "of",
    reflection: "Thinking scenario",
    practical: "Practical challenge",
    progress: "Assessment progress",
    savePending: "Saving your answer…",
    saved: "Progress saved",
    guest: "Guest session · progress is not stored in your account",
    saveError: "Your answer could not be saved. Try again before continuing.",
    next: "Next question",
    previous: "Previous",
    pause: "Save and exit",
    submit: "See my top 3 recommendations",
    submitting: "Calculating your recommendations…",
    retry: "Try again",
    resultEyebrow: "YOUR CAREER DISCOVERY RESULTS",
    resultTitle: "Your top three directions",
    resultIntro: "These recommendations combine your practical challenge results, thinking patterns, and activity preference.",
    topMatches: "TOP 3 RECOMMENDATIONS",
    scoreMethod: "Match score: practical challenges 50% · thinking patterns 35% · activity preference 15%",
    rationale: "Your strongest signals",
    disclaimer: "These are exploration suggestions, not a personality diagnosis or a promise of career success. Practical performance carries half of each match score.",
    retake: "Explore another direction",
    choosePath: "Choose a recommended path",
    selectedPath: "Selected path",
    currentPath: "Current path",
    switchText: "Your current journey will be kept in your history before the new path starts.",
    saveText: "Your choice will be saved to your account before opening the learning path.",
    openRoadmap: "Open my roadmap",
    reviewSwitch: "Review career switch",
    confirmSwitch: "Confirm career switch",
    cancel: "Cancel",
    historyTitle: "Your saved career journeys",
    active: "Current path",
    archived: "Archived",
    saving: "Saving…",
    saveFailure: "We couldn’t save your career path. Please try again.",
    details: "Show data table",
    tableCaption: "Scenario data",
  },
  ar: {
    eyebrow: "الفضول بداية جيدة",
    title: "اكتشف اتجاهك المهني",
    intro: "رحلة عملية لاكتشاف المسار، تجمع بين طريقة تفكيرك وحل مشكلات واقعية.",
    tag: "اكتشاف مهني من ١٢ سؤالاً",
    startTitle: "استكشف طريقة تفكيرك",
    startBody: "أجب عن تسلسل واحد متنوع يضم سبعة سيناريوهات للتفكير وخمسة تحديات عملية. لا تحتاج إلى خبرة مهنية أو برمجية سابقة.",
    counts: "٧ سيناريوهات للتفكير",
    practicalCount: "٥ تحديات عملية",
    time: "نحو ٦ دقائق · بلا مؤقت",
    privacy: "يُحفظ تقدم وإجابات المستخدم المسجل تلقائياً ويمكنه استئناف التقييم. ويمكن للضيف إكماله أيضاً، لكن يبقى تقدمه ضمن جلسة الصفحة.",
    begin: "ابدأ التقييم",
    startNew: "ابدأ تقييماً جديداً",
    continue: "استأنف التقييم المحفوظ",
    continueLocal: "استأنف التقييم",
    savedAt: "تقدمك المحفوظ: السؤال",
    seeSaved: "عرض التوصيات المحفوظة",
    loadingProgress: "نتحقق من وجود تقييم محفوظ…",
    progressUnavailable: "تعذر الوصول إلى التقدم المحفوظ مؤقتاً. يمكنك بدء تقييم جديد.",
    question: "السؤال",
    of: "من",
    reflection: "سيناريو للتفكير",
    practical: "تحدٍ عملي",
    progress: "تقدم التقييم",
    savePending: "جارٍ حفظ إجابتك…",
    saved: "تم حفظ التقدم",
    guest: "جلسة ضيف · لا يُخزن التقدم في الحساب",
    saveError: "تعذر حفظ إجابتك. حاول مجدداً قبل المتابعة.",
    next: "السؤال التالي",
    previous: "السابق",
    pause: "حفظ وخروج",
    submit: "اعرض أفضل ٣ توصيات",
    submitting: "جارٍ حساب التوصيات…",
    retry: "حاول مجدداً",
    resultEyebrow: "نتائج اكتشاف المسار المهني",
    resultTitle: "أفضل ثلاثة اتجاهات لك",
    resultIntro: "تجمع هذه التوصيات بين نتائج التحديات العملية وأنماط التفكير وتفضيل النشاط.",
    topMatches: "أفضل ٣ توصيات",
    scoreMethod: "مؤشر التوافق: التحديات العملية ٥٠٪ · أنماط التفكير ٣٥٪ · تفضيل النشاط ١٥٪",
    rationale: "أبرز المؤشرات لديك",
    disclaimer: "هذه اقتراحات للاستكشاف وليست تشخيصاً للشخصية أو ضماناً للنجاح المهني. يشكل الأداء العملي نصف مؤشر التوافق.",
    retake: "استكشف اتجاهاً آخر",
    choosePath: "اختر مساراً موصى به",
    selectedPath: "المسار المحدد",
    currentPath: "المسار الحالي",
    switchText: "سيبقى سجل مسارك الحالي محفوظاً قبل بدء المسار الجديد.",
    saveText: "سيُحفظ اختيارك في حسابك قبل فتح مسار التعلم.",
    openRoadmap: "افتح خارطة التعلّم",
    reviewSwitch: "مراجعة تغيير المسار",
    confirmSwitch: "تأكيد تغيير المسار",
    cancel: "إلغاء",
    historyTitle: "رحلاتك المهنية المحفوظة",
    active: "المسار الحالي",
    archived: "مؤرشف",
    saving: "جارٍ الحفظ…",
    saveFailure: "تعذر حفظ المسار المهني. حاول مجدداً.",
    details: "عرض جدول البيانات",
    tableCaption: "بيانات السيناريو",
  },
} as const

type Copy = (typeof copy)[keyof typeof copy]

async function fetchCareerHistory(url: string): Promise<CareerHistory> {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error("Career history unavailable")
  return response.json()
}

async function fetchDiscoveryState(url: string): Promise<CareerDiscoveryState> {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error("Assessment progress unavailable")
  return response.json()
}

function displayCareerName(role: string, lang: DiscoveryLanguage) {
  if (lang === "en") return role
  const names: Record<string, string> = {
    "Data Analyst": "محلل بيانات",
    "Data Engineer": "مهندس بيانات",
    "Frontend Developer": "مطور واجهات أمامية",
    "UI/UX Designer": "مصمم واجهات وتجربة مستخدم",
    "Backend Developer": "مطور خلفية",
    "AI / ML Engineer": "مهندس ذكاء اصطناعي وتعلّم آلة",
    "Cybersecurity Analyst": "محلل أمن سيبراني",
  }
  return names[role] ?? role
}

export function DiscoverView({ lang, onChooseCareer }: { lang: Language; onChooseCareer: (career: string) => Promise<void> }) {
  const ar = lang === "ar"
  const t: Copy = copy[lang]
  const { data: careerHistory, mutate: mutateCareerHistory } = useSWR<CareerHistory>("/api/career-journeys", fetchCareerHistory)
  const { data: discoveryState, error: progressError, mutate: mutateDiscoveryState } = useSWR<CareerDiscoveryState>("/api/career-discovery", fetchDiscoveryState)
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [questions, setQuestions] = useState<DiscoveryQuestion[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [assessmentId, setAssessmentId] = useState<string | null>(null)
  const [result, setResult] = useState<CareerDiscoveryResult | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [savingCareer, setSavingCareer] = useState(false)
  const [starting, setStarting] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [saveState, setSaveState] = useState<SaveState>("idle")
  const [saveError, setSaveError] = useState("")
  const [assessmentError, setAssessmentError] = useState("")
  const [confirmSwitch, setConfirmSwitch] = useState(false)
  const saveQueue = useRef<Promise<boolean>>(Promise.resolve(true))
  const previousAuthentication = useRef<boolean | null>(null)
  const authenticated = discoveryState?.authenticated

  useEffect(() => {
    if (authenticated === undefined) return
    const wasAuthenticated = previousAuthentication.current
    previousAuthentication.current = authenticated
    if (wasAuthenticated && !authenticated) {
      setStarted(false)
      setStep(0)
      setQuestions([])
      setAnswers({})
      setAssessmentId(null)
      setResult(null)
      setSelected(null)
      setSaveState("idle")
      setSaveError("")
      setAssessmentError("")
    }
  }, [authenticated])

  const currentCareer = careerHistory?.active?.role ?? null
  const rankedRecommendations = result?.recommendations ?? []
  const topThree = rankedRecommendations.slice(0, 3)
  const selectedCareer = selected ?? (topThree.some((recommendation) => recommendation.role === currentCareer) ? currentCareer : null)
  const question = questions[step]
  const selectedAnswer = question ? answers[question.id] : undefined
  const localDraftExists = !result && questions.length === 12 && Object.keys(answers).length > 0
  const savedDraft = discoveryState?.draft

  const persistProgress = (id: string | null, nextAnswers: Record<string, string>, currentIndex: number) => {
    if (!id) return Promise.resolve(true)

    const save = async () => {
      setSaveState("saving")
      setSaveError("")
      const response = await fetch("/api/career-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save-progress", assessmentId: id, currentIndex, answers: nextAnswers }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.saved) throw new Error(ar ? t.saveError : data?.error || t.saveError)
      setSaveState("saved")
      return true
    }

    const queued = saveQueue.current.then(save, save).catch((error: unknown) => {
      setSaveState("error")
      setSaveError(error instanceof Error ? error.message : t.saveError)
      return false
    })
    saveQueue.current = queued
    return queued
  }

  const beginAssessment = async (startNew: boolean) => {
    setStarting(true)
    setAssessmentError("")
    try {
      const response = await fetch("/api/career-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: startNew ? "start-new" : "start" }),
      })
      const data = await response.json().catch(() => null) as StartedAssessment | null
      if (!response.ok || !data || data.questions?.length !== 12) throw new Error(ar ? t.retry : data?.error || "The assessment could not be started. Please try again.")
      setAssessmentId(data.assessmentId)
      setQuestions(data.questions)
      setAnswers(data.answers)
      setStep(data.currentIndex)
      setResult(null)
      setSelected(null)
      setSaveState(data.persisted ? "saved" : "session")
      setSaveError("")
      setStarted(true)
      await mutateDiscoveryState()
    } catch (error) {
      setAssessmentError(error instanceof Error ? error.message : t.retry)
    } finally {
      setStarting(false)
    }
  }

  const resumeSavedAssessment = (draft: CareerAssessmentDraft) => {
    setAssessmentId(draft.assessmentId)
    setQuestions(draft.questions)
    setAnswers(draft.answers)
    setStep(draft.currentIndex)
    setResult(null)
    setSelected(null)
    setSaveState("saved")
    setSaveError("")
    setAssessmentError("")
    setStarted(true)
  }

  const resumeLocalAssessment = () => {
    setAssessmentError("")
    setStarted(true)
  }

  const chooseAnswer = (optionId: string) => {
    if (!question) return
    const nextAnswers = { ...answers, [question.id]: optionId }
    setAnswers(nextAnswers)
    if (assessmentId) void persistProgress(assessmentId, nextAnswers, step)
    else setSaveState("session")
  }

  const continueAssessment = async () => {
    if (!question || !selectedAnswer || submitting) return
    setAssessmentError("")
    if (step === questions.length - 1) {
      setSubmitting(true)
      try {
        const saved = await persistProgress(assessmentId, answers, step)
        if (!saved) return
        const response = await fetch("/api/career-discovery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "submit", assessmentId, answers }),
        })
        const data = await response.json().catch(() => null)
        if (!response.ok || !data?.result) throw new Error(ar ? t.retry : data?.error || "Your answers could not be evaluated. Please try again.")
        setResult(data.result as CareerDiscoveryResult)
        setSelected(null)
        setStarted(false)
        setSaveState(data.saved ? "saved" : "session")
        await mutateDiscoveryState()
      } catch (error) {
        setAssessmentError(error instanceof Error ? error.message : t.retry)
      } finally {
        setSubmitting(false)
      }
      return
    }

    const nextIndex = step + 1
    const saved = await persistProgress(assessmentId, answers, nextIndex)
    if (!saved) return
    setStep(nextIndex)
  }

  const goToPrevious = async () => {
    if (step === 0) {
      const saved = await persistProgress(assessmentId, answers, step)
      if (!saved) return
      setStarted(false)
      await mutateDiscoveryState()
      return
    }
    const previousIndex = step - 1
    const saved = await persistProgress(assessmentId, answers, previousIndex)
    if (!saved) return
    setStep(previousIndex)
  }

  const saveSelectedCareer = async () => {
    if (!selectedCareer) return
    if (currentCareer && currentCareer !== selectedCareer && !confirmSwitch) {
      setConfirmSwitch(true)
      return
    }
    setSavingCareer(true)
    setSaveError("")
    try {
      await onChooseCareer(selectedCareer)
      await mutateCareerHistory()
      setConfirmSwitch(false)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : t.saveFailure)
      setConfirmSwitch(false)
    } finally {
      setSavingCareer(false)
    }
  }

  const showSavedResult = () => {
    if (!discoveryState?.latestResult) return
    setResult(discoveryState.latestResult)
    setSelected(null)
    setStarted(false)
    setAssessmentError("")
  }

  return (
    <div className="view-stack discovery-assessment" dir={ar ? "rtl" : "ltr"}>
      <div className="page-intro">
        <div><p className="eyebrow">{t.eyebrow}</p><h1>{t.title}</h1><p className="muted">{t.intro}</p></div>
        <span className="intro-icon"><Compass size={24} aria-hidden="true" /></span>
      </div>

      {!started && !result && <section className="panel assessment-intro discovery-intro">
        <div className="assessment-symbol"><Target size={27} aria-hidden="true" /></div>
        <div className="assessment-body">
          <span className="demo-tag inline-tag"><Sparkles size={12} aria-hidden="true" />{t.tag}</span>
          <h2>{t.startTitle}</h2>
          <p className="muted">{t.startBody}</p>
          <div className="assessment-meta">
            <span><CircleHelp size={15} aria-hidden="true" />{t.counts}</span>
            <span><Rocket size={15} aria-hidden="true" />{t.practicalCount}</span>
            <span><Sparkles size={15} aria-hidden="true" />{t.time}</span>
          </div>
          <p className="discovery-privacy-note">{t.privacy}</p>
          {(savedDraft || localDraftExists) ? <div className="discovery-start-actions">
            <button className="button button-primary" type="button" disabled={starting} onClick={() => localDraftExists ? resumeLocalAssessment() : savedDraft && resumeSavedAssessment(savedDraft)}>
              {starting ? <LoaderCircle className="discovery-button-spinner" size={15} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}{localDraftExists ? t.continueLocal : t.continue}
            </button>
            <span className="discovery-resume-label">{savedDraft ? `${t.savedAt} ${savedDraft.currentIndex + 1} ${t.of} 12` : t.guest}</span>
            <button className="button button-outline" type="button" disabled={starting} onClick={() => void beginAssessment(true)}>{t.startNew}</button>
          </div> : <button className="button button-primary" type="button" disabled={starting} onClick={() => void beginAssessment(false)}>
            {starting ? <LoaderCircle className="discovery-button-spinner" size={15} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}{t.begin}
          </button>}
          {discoveryState?.latestResult && <button className="discovery-saved-result-link" type="button" onClick={showSavedResult}>{t.seeSaved}<ArrowRight size={14} aria-hidden="true" /></button>}
          {progressError && <p className="career-inline-error" role="status">{t.progressUnavailable}</p>}
          {assessmentError && <p className="career-inline-error" role="alert">{assessmentError}</p>}
          {!discoveryState && !progressError && <p className="discovery-loading-note" role="status">{t.loadingProgress}</p>}
        </div>
      </section>}

      {started && question && <section className="panel assessment-panel discovery-question-panel">
        <div className="assessment-top">
          <div>
            <p className="eyebrow">{t.question.toLocaleUpperCase()} {step + 1} {t.of} 12</p>
            <h2>{question.kind === "practical" ? t.practical : t.reflection}</h2>
          </div>
          <span className="step-counter">{String(step + 1).padStart(2, "0")} / 12</span>
        </div>
        <div className="step-track" role="progressbar" aria-label={t.progress} aria-valuemin={0} aria-valuemax={12} aria-valuenow={step + 1}><span style={{ width: `${((step + 1) / 12) * 100}%` }} /></div>
        <h3 className="question-title" id="discovery-question-title">{question.prompt[lang]}</h3>
        {question.table && <div className="discovery-table-wrap"><table className="discovery-table">
          <caption>{question.table.caption[lang]}</caption>
          <thead><tr>{question.table.columns.map((column, index) => <th scope="col" key={`column-${index}`}>{column[lang]}</th>)}</tr></thead>
          <tbody>{question.table.rows.map((row, rowIndex) => <tr key={`row-${rowIndex}`}>{row.map((cell, cellIndex) => <td key={`cell-${rowIndex}-${cellIndex}`}>{cell[lang]}</td>)}</tr>)}</tbody>
        </table></div>}
        <fieldset className="answer-list discovery-answer-list">
          <legend className="sr-only">{question.prompt[lang]}</legend>
          {question.options.map((option, index) => <label className={`answer-option ${selectedAnswer === option.id ? "selected" : ""}`} key={`${question.id}-${option.id}`}>
            <input className="sr-only" type="radio" name={`answer-${question.id}`} value={option.id} checked={selectedAnswer === option.id} onChange={() => chooseAnswer(option.id)} />
            <span className="answer-radio" aria-hidden="true">{selectedAnswer === option.id && <span />}</span>
            <span>{option.label[lang]}</span>
            <span className="discovery-option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
          </label>)}
        </fieldset>
        <div className="discovery-question-status" aria-live="polite">
          {assessmentId && saveState === "saving" && <span><LoaderCircle className="discovery-inline-spinner" size={14} aria-hidden="true" />{t.savePending}</span>}
          {assessmentId && saveState === "saved" && <span><Check size={14} aria-hidden="true" />{t.saved}</span>}
          {!assessmentId && <span>{t.guest}</span>}
        </div>
        {saveError && <p className="career-inline-error" role="alert">{ar ? t.saveError : saveError}</p>}
        {assessmentError && <p className="career-inline-error" role="alert">{assessmentError}</p>}
        <div className="assessment-actions discovery-actions">
          <button className="button button-quiet" type="button" onClick={() => void goToPrevious()} disabled={submitting || saveState === "saving"}>
            <ArrowLeft size={15} aria-hidden="true" />{step === 0 ? t.pause : t.previous}
          </button>
          <button className="button button-primary" type="button" disabled={!selectedAnswer || submitting || saveState === "saving"} onClick={() => void continueAssessment()}>
            {submitting ? <LoaderCircle className="discovery-button-spinner" size={15} aria-hidden="true" /> : null}{submitting ? t.submitting : step === 11 ? t.submit : t.next}<ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </section>}

      {result && <>
        <section className="result-banner discovery-result-banner">
          <div className="result-spark"><Sparkles size={23} aria-hidden="true" /></div>
          <div><span className="demo-tag inline-tag">{t.resultEyebrow}</span><h2>{t.resultTitle}</h2><p>{t.resultIntro}</p></div>
          <button className="button button-outline" type="button" onClick={() => { setResult(null); setSelected(null); setQuestions([]); setAnswers({}); setAssessmentId(null); setStep(0); setSaveState("idle"); setAssessmentError("") }}>{t.retake}</button>
        </section>
        <div className="results-heading"><div><p className="eyebrow">{t.topMatches}</p><h2>{t.choosePath}</h2></div><span className="muted small-copy">{t.scoreMethod}</span></div>
        <CareerDiscoveryResults recommendations={topThree} lang={lang} selectedCareer={selectedCareer} onSelectCareer={(role) => { setSelected(role); setConfirmSwitch(false); setSaveError("") }} />
        <p className="career-match-disclaimer">{t.disclaimer}</p>
        {selectedCareer && <div className="selection-banner"><div>
          <strong>{currentCareer && currentCareer !== selectedCareer ? `${t.currentPath}: ${displayCareerName(currentCareer, lang)}` : `${t.selectedPath}: ${displayCareerName(selectedCareer, lang)}`}</strong>
          <span>{currentCareer && currentCareer !== selectedCareer ? t.switchText : t.saveText}</span>
        </div><button className="button button-primary" type="button" disabled={savingCareer} onClick={() => void saveSelectedCareer()}>
          {savingCareer ? t.saving : confirmSwitch ? t.confirmSwitch : currentCareer && currentCareer !== selectedCareer ? t.reviewSwitch : t.openRoadmap}<ArrowRight size={16} aria-hidden="true" />
        </button></div>}
        {confirmSwitch && <div className="career-switch-confirm" role="status"><span>{ar ? "سيبقى سجل المسار السابق محفوظاً ويمكنك الرجوع إليه لاحقاً." : "Your previous career journey stays in your history and can be revisited later."}</span><button type="button" className="button button-quiet" onClick={() => { setSelected(currentCareer); setConfirmSwitch(false) }}>{t.cancel}</button></div>}
        {saveError && <p className="form-error" role="alert">{saveError}</p>}
        {careerHistory?.authenticated && careerHistory.history.length > 0 && <section className="career-history-panel" aria-labelledby="career-history-title"><div><p className="eyebrow">{ar ? "تاريخ المسارات" : "CAREER HISTORY"}</p><h3 id="career-history-title">{t.historyTitle}</h3></div><ul>{careerHistory.history.slice(0, 4).map((journey) => <li key={journey.id}><span>{displayCareerName(journey.role, lang)}</span><small>{journey.endedAt ? t.archived : t.active} · {new Intl.DateTimeFormat(ar ? "ar" : "en", { dateStyle: "medium" }).format(new Date(journey.selectedAt))}</small></li>)}</ul></section>}
      </>}
    </div>
  )
}
