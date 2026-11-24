"use client"

import { useRef, useState, type ChangeEvent } from "react"
import useSWR from "swr"
import {
  ArrowLeft, ArrowRight, BarChart3, BrainCircuit, Check, CheckCircle2,
  ChevronRight, FileText, Lightbulb, LoaderCircle, LockKeyhole, Sparkles,
} from "lucide-react"
import { CareerResultsDashboard } from "./career-results-dashboard"
import type {
  AssessmentBundle, CareerAssessmentQuestion, CareerAssessmentResults,
  ExperienceLevel,
} from "./career-assessment-types"
import type { Language } from "./types"

const MAX_CV_SIZE = 5 * 1024 * 1024

type SavedAssessmentRecord = {
  id: string
  role: string
  createdAt: string
  result: CareerAssessmentResults
  assessment?: AssessmentBundle | null
  answers?: Record<string, string>
}

type SavedAssessmentDraft = {
  id: string
  role: string
  level: ExperienceLevel
  assessment: AssessmentBundle
  answers: Record<string, string>
  currentIndex: number
}
type SavedAssessmentsResponse = { results: SavedAssessmentRecord[]; draft: SavedAssessmentDraft | null }

function isCareerAssessmentResult(value: unknown): value is CareerAssessmentResults {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const result = value as Partial<CareerAssessmentResults>
  return (result.mode === "ai" || result.mode === "prototype")
    && typeof result.role === "string"
    && Array.isArray(result.roadmap)
}

function isSavedAssessmentRecord(value: unknown): value is SavedAssessmentRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const record = value as Record<string, unknown>
  return typeof record.id === "string"
    && typeof record.role === "string"
    && typeof record.createdAt === "string"
    && isCareerAssessmentResult(record.result)
}

function isSavedAssessmentDraft(value: unknown): value is SavedAssessmentDraft {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const draft = value as Record<string, unknown>
  return typeof draft.id === "string"
    && typeof draft.role === "string"
    && typeof draft.level === "string"
    && typeof draft.currentIndex === "number"
    && Boolean(draft.assessment && typeof draft.assessment === "object")
    && Boolean(draft.answers && typeof draft.answers === "object" && !Array.isArray(draft.answers))
}

async function fetchSavedAssessments(url: string): Promise<SavedAssessmentsResponse> {
  const response = await fetch(url, { cache: "no-store" })
  const payload = await response.json().catch(() => null) as { results?: unknown; draft?: unknown; error?: string } | null
  if (response.status === 401) return { results: [], draft: null }
  if (!response.ok) throw new Error(payload?.error || "Saved assessments are temporarily unavailable.")
  return {
    results: Array.isArray(payload?.results) ? payload.results.filter(isSavedAssessmentRecord) : [],
    draft: isSavedAssessmentDraft(payload?.draft) ? payload.draft : null,
  }
}

type FlowStage = "setup" | "generating" | "assessment" | "review" | "evaluating" | "results"

const copy = {
  en: {
    eyebrow: "PERSONALIZED CAREER INTELLIGENCE", title: "Analyze your career fit", intro: "Compare your experience with a target role, then validate your skills with a short, tailored assessment.", sample: "PERSONALIZED SKILL ASSESSMENT", aiMode: "AI-generated assessment", prototypeMode: "Prototype sample · rule-based, not live AI", role: "Target career", level: "Target level", selectRole: "Choose a role", intern: "Intern", entry: "Entry-level", junior: "Junior", uploadTitle: "Add your CV", uploadDesc: "Upload a PDF to extract the skills and experience relevant to your selected path.", browse: "Choose a PDF", noFile: "No file selected", runAnalysis: "I Want to See My Analysis", privacy: "Uploaded PDF files and full extracted text are not stored. If signed in, the generated assessment, extracted skill evidence, and your answers are saved securely to your account so you can resume; guest assessments stay in this page session.", fileTypeError: "Please choose a PDF file.", fileSizeError: "Please choose a PDF smaller than 5 MB.", selectRoleError: "Choose a career path to continue.", genericError: "We could not prepare your assessment right now. Please try again.", levelNote: "Six questions · about 5 minutes · no timer", assessmentEyebrow: "SKILL VALIDATION", loadingTitle: "Building your assessment", loadingBody: "We’re identifying CV skills and preparing questions around your chosen role.", loadingStep1: "Reading career signals", loadingStep2: "Tuning question difficulty", loadingStep3: "Preparing your assessment", question: "Question", of: "of", progress: "Assessment progress", cvSignal: "From your CV", roleFoundation: "Role foundation", type: { "multiple-choice": "Choose the best answer", scenario: "Practical scenario", "problem-solving": "Problem solving", technical: "Technical fundamentals" }, responsePlaceholder: "Explain your approach and the trade-offs you would consider…", previous: "Previous", next: "Continue", review: "Review answers", reviewEyebrow: "FINAL CHECK", reviewTitle: "Review before submitting", reviewIntro: "Take a moment to check your answers. You can edit any response before evaluation.", edit: "Edit answer", unanswered: "No answer yet", submit: "Evaluate my answers", evaluatingTitle: "Evaluating your skill profile", evaluatingBody: "We’re comparing demonstrated understanding with the skills in your CV and your selected role.", resultEyebrow: "YOUR CAREER INTELLIGENCE REPORT", questionTypes: "A mix of applied scenarios, problem solving, and technical fundamentals.", backToSetup: "Back to setup", cancel: "Back", fileHint: "PDF · up to 5 MB", step1: "CV + role", step2: "Assessment", step3: "Your profile", assessmentTitle: "Your personalized assessment", assessmentIntro: "Questions are based on your CV signals, role fundamentals, and selected experience level.", noCvContext: "No CV was attached. This assessment focuses on the selected role’s fundamentals.", tailored: "Tailored to", retry: "Try again", prototypeNote: "Rule-based prototype using CV keyword matches and role question templates; no live AI was used.", uploadPrivacy: "Uploaded PDF files are not stored. Signed-in assessment reports and answers are saved to your account; guest progress stays in this page session.", savingAnswers: "Saving your answers…", answersSaved: "Your answers are saved to your account.", savedAssessment: "Latest saved assessment", viewSavedAssessment: "View saved assessment", savedDraft: "Assessment in progress", resumeDraft: "Resume assessment", savedAssessmentsError: "Saved assessments could not be loaded. Please try again.", finish: "See my results",
  },
  ar: {
    eyebrow: "تحليل مهني شخصي", title: "حلّل مدى توافقك المهني", intro: "قارن خبراتك بالمسار المستهدف، ثم تحقق من مهاراتك عبر تقييم قصير ومخصص.", sample: "تقييم مهارات شخصي", aiMode: "تقييم مُنشأ بالذكاء الاصطناعي", prototypeMode: "نموذج تفاعلي · قواعد ثابتة وليس ذكاءً اصطناعياً مباشراً", role: "المسار المستهدف", level: "المستوى المستهدف", selectRole: "اختر مساراً", intern: "متدرب", entry: "مبتدئ", junior: "مبتدئ متقدم", uploadTitle: "أضف سيرتك الذاتية", uploadDesc: "ارفع ملف PDF لاستخراج المهارات والخبرات المناسبة للمسار المختار.", browse: "اختر ملف PDF", noFile: "لم يتم اختيار ملف", runAnalysis: "أريد رؤية تحليلي", privacy: "لا يُحفظ ملف PDF أو نصه المستخرج بالكامل. إذا سجلت الدخول، يُحفظ التقييم المُنشأ بما فيه أدلة المهارات المستخرجة وإجاباتك بأمان في حسابك للمتابعة؛ وتبقى تقييمات الضيوف ضمن جلسة الصفحة.", fileTypeError: "يرجى اختيار ملف PDF.", fileSizeError: "اختر ملف PDF أصغر من ٥ ميغابايت.", selectRoleError: "اختر مساراً مهنياً للمتابعة.", genericError: "تعذر إعداد التقييم الآن. حاول مرة أخرى.", levelNote: "٦ أسئلة · نحو ٥ دقائق · بلا مؤقت", assessmentEyebrow: "التحقق من المهارات", loadingTitle: "نُعدّ تقييمك", loadingBody: "نستخرج مؤشرات المهارات من السيرة ونُعدّ أسئلة مرتبطة بالمسار المختار.", loadingStep1: "قراءة مؤشرات الخبرة", loadingStep2: "ملاءمة صعوبة الأسئلة", loadingStep3: "إعداد التقييم", question: "السؤال", of: "من", progress: "تقدم التقييم", cvSignal: "من سيرتك", roleFoundation: "أساسيات المسار", type: { "multiple-choice": "اختر أفضل إجابة", scenario: "سيناريو عملي", "problem-solving": "حل المشكلات", technical: "أساسيات تقنية" }, responsePlaceholder: "اشرح طريقتك والمفاضلات التي ستأخذها في الحسبان…", previous: "السابق", next: "متابعة", review: "مراجعة الإجابات", reviewEyebrow: "مراجعة أخيرة", reviewTitle: "راجع إجاباتك قبل الإرسال", reviewIntro: "تحقق من إجاباتك، ويمكنك تعديل أي إجابة قبل التقييم.", edit: "تعديل الإجابة", unanswered: "لا توجد إجابة بعد", submit: "قيّم إجاباتي", evaluatingTitle: "نقيّم ملف مهاراتك", evaluatingBody: "نقارن الفهم الذي أظهرته بمهارات سيرتك والمسار المختار.", resultEyebrow: "تقريرك المهني", questionTypes: "مزيج من السيناريوهات التطبيقية وحل المشكلات والأساسيات التقنية.", backToSetup: "العودة للإعداد", cancel: "رجوع", fileHint: "PDF · حتى ٥ ميغابايت", step1: "السيرة والمسار", step2: "التقييم", step3: "ملفك المهني", assessmentTitle: "تقييمك الشخصي", assessmentIntro: "الأسئلة مبنية على مؤشرات سيرتك وأساسيات المسار ومستوى الخبرة المختار.", noCvContext: "لم تُرفق سيرة ذاتية؛ يركز التقييم على أساسيات المسار المختار.", tailored: "مخصص لـ", retry: "حاول مرة أخرى", prototypeNote: "نموذج قائم على مطابقة كلمات السيرة وأسئلة المسار؛ لم يُستخدم ذكاء اصطناعي مباشر.", uploadPrivacy: "لا يُحفظ ملف PDF نفسه. تُحفظ تقارير التقييم وإجابات المستخدمين المسجلين في حساباتهم؛ وتبقى بيانات الضيوف ضمن جلسة الصفحة.", savingAnswers: "جارٍ حفظ إجاباتك…", answersSaved: "حُفظت إجاباتك في حسابك.", savedAssessment: "آخر تقييم محفوظ", viewSavedAssessment: "عرض التقييم المحفوظ", savedDraft: "تقييم قيد الإنجاز", resumeDraft: "متابعة التقييم", savedAssessmentsError: "تعذر تحميل التقييمات المحفوظة. حاول مرة أخرى.", finish: "شاهد نتائجي",
  },
} as const

type AssessmentCopy = (typeof copy)[keyof typeof copy]

const roles = ["Data Engineer", "Data Analyst", "Backend Developer", "AI / ML Engineer", "Cybersecurity Analyst"] as const

export function CareerAssessmentFlow({ lang }: { lang: Language }) {
  const t = copy[lang]
  const { data: savedAssessments, error: savedAssessmentsError, mutate: refreshSavedAssessments } = useSWR<SavedAssessmentsResponse>("/api/career-assessment", fetchSavedAssessments)
  const latestSavedReport = savedAssessments?.results[0] ?? null
  const savedDraft = savedAssessments?.draft ?? null
  const [stage, setStage] = useState<FlowStage>("setup")
  const [role, setRole] = useState("")
  const [level, setLevel] = useState<ExperienceLevel>("entry")
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState("")
  const [error, setError] = useState("")
  const [assessment, setAssessment] = useState<AssessmentBundle | null>(null)
  const [responses, setResponses] = useState<Record<string, string>>({})
  const [questionIndex, setQuestionIndex] = useState(0)
  const [results, setResults] = useState<CareerAssessmentResults | null>(null)
  const [assessmentRecordId, setAssessmentRecordId] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | null>(null)
  const draftSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const draftSaveQueue = useRef<Promise<boolean>>(Promise.resolve(true))

  const saveDraftProgress = (nextAnswers: Record<string, string>, nextIndex: number) => {
    if (!assessmentRecordId) return Promise.resolve(true)

    const save = async () => {
      const response = await fetch("/api/career-assessment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save-progress", assessmentId: assessmentRecordId, currentIndex: nextIndex, answers: nextAnswers }),
      })
      const payload = await response.json().catch(() => null) as { saved?: boolean; error?: string } | null
      if (!response.ok || !payload?.saved) throw new Error(payload?.error || t.genericError)
      setError("")
      setSaveStatus("saved")
      return true
    }

    setSaveStatus("saving")
    const queued = draftSaveQueue.current.then(save, save).catch((saveError: unknown) => {
      setSaveStatus(null)
      setError(saveError instanceof Error ? saveError.message : t.genericError)
      return false
    })
    draftSaveQueue.current = queued
    return queued
  }

  const clearDraftSaveTimer = () => {
    if (draftSaveTimer.current) clearTimeout(draftSaveTimer.current)
    draftSaveTimer.current = null
  }

  const scheduleDraftSave = (nextAnswers: Record<string, string>, nextIndex: number) => {
    if (!assessmentRecordId) return
    setSaveStatus("saving")
    clearDraftSaveTimer()
    draftSaveTimer.current = setTimeout(() => {
      draftSaveTimer.current = null
      void saveDraftProgress(nextAnswers, nextIndex)
    }, 350)
  }

  const saveBeforeNavigation = async (nextIndex: number) => {
    clearDraftSaveTimer()
    return saveDraftProgress(responses, nextIndex)
  }

  const resumeSavedDraft = (draft: SavedAssessmentDraft) => {
    setRole(draft.role)
    setLevel(draft.level)
    setAssessment(draft.assessment)
    setResponses(draft.answers)
    setQuestionIndex(Math.max(0, Math.min(draft.assessment.questions.length - 1, draft.currentIndex)))
    setAssessmentRecordId(draft.id)
    setSaveStatus("saved")
    setResults(null)
    setError("")
    setStage("assessment")
  }

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    setFileError("")
    setError("")
    if (!file) {
      setCvFile(null)
      return
    }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setFileError(t.fileTypeError)
      setCvFile(null)
      return
    }
    if (file.size > MAX_CV_SIZE) {
      setFileError(t.fileSizeError)
      setCvFile(null)
      return
    }
    setCvFile(file)
  }

  const startAssessment = async () => {
    if (!role) {
      setError(t.selectRoleError)
      return
    }
    setError("")
    setStage("generating")
    const formData = new FormData()
    formData.append("role", role)
    formData.append("level", level)
    formData.append("language", lang)
    formData.append("requestId", crypto.randomUUID())
    if (cvFile) formData.append("cv", cvFile)

    try {
      const response = await fetch("/api/career-assessment", { method: "POST", body: formData })
      const data = await response.json() as AssessmentBundle & { error?: string }
      if (!response.ok || !Array.isArray(data.questions)) throw new Error(lang === "ar" ? t.genericError : data.error || t.genericError)
      clearDraftSaveTimer()
      setAssessment(data)
      setAssessmentRecordId(data.assessmentRecordId ?? null)
      setSaveStatus(data.persisted ? "saved" : null)
      setResponses({})
      setQuestionIndex(0)
      setStage("assessment")
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.genericError)
      setStage("setup")
    }
  }

  const updateResponse = (questionId: string, value: string) => {
    const nextAnswers = { ...responses, [questionId]: value }
    setResponses(nextAnswers)
    scheduleDraftSave(nextAnswers, questionIndex)
  }

  const moveToQuestion = async (nextIndex: number) => {
    if (!await saveBeforeNavigation(nextIndex)) return
    setQuestionIndex(nextIndex)
  }

  const leaveAssessment = async () => {
    if (!await saveBeforeNavigation(questionIndex)) return
    setStage("setup")
  }

  const reviewAnswers = async () => {
    if (!await saveBeforeNavigation(questionIndex)) return
    setStage("review")
  }

  const evaluateAnswers = async () => {
    if (!assessment) return
    if (!await saveBeforeNavigation(questionIndex)) return
    setError("")
    setStage("evaluating")
    const payload = {
      language: lang,
      role,
      level,
      mode: assessment.mode,
      extractedSkills: assessment.extractedSkills,
      roleEssentials: assessment.roleEssentials,
      questions: assessment.questions,
      answers: assessment.questions.map((question) => ({ questionId: question.id, value: responses[question.id]?.trim() ?? "" })),
      assessmentRecordId,
    }

    try {
      const response = await fetch("/api/career-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(lang === "ar" ? t.genericError : data.error || t.genericError)
      const { assessmentRecordId: savedId, ...savedResult } = data as CareerAssessmentResults & { assessmentRecordId?: unknown }
      setResults(savedResult as CareerAssessmentResults)
      setAssessmentRecordId(typeof savedId === "string" ? savedId : null)
      setStage("results")
      void refreshSavedAssessments()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.genericError)
      setStage("review")
    }
  }

  const reset = () => {
    clearDraftSaveTimer()
    setStage("setup")
    setAssessment(null)
    setResponses({})
    setQuestionIndex(0)
    setResults(null)
    setAssessmentRecordId(null)
    setSaveStatus(null)
    setError("")
  }

  if (stage === "results" && results) return <CareerResultsDashboard results={results} lang={lang} assessmentRecordId={assessmentRecordId} onRestart={reset} />

  if (stage === "setup") {
    return (
      <div className="view-stack career-analysis-flow">
        <div className="page-intro"><div><p className="eyebrow">{t.eyebrow}</p><h1>{t.title}</h1><p className="muted">{t.intro}</p></div><span className="intro-icon"><BarChart3 aria-hidden="true" /></span></div>
        <section className="panel analyze-form-panel career-setup-panel">
          <span className="demo-tag inline-tag"><Sparkles aria-hidden="true" />{t.sample}</span>
          <div className="form-grid">
            <label className="form-field"><span>{t.role}</span><select value={role} onChange={(event) => { setRole(event.target.value); setError("") }}><option value="">{t.selectRole}</option>{roles.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="form-field"><span>{t.level}</span><select value={level} onChange={(event) => setLevel(event.target.value as ExperienceLevel)}><option value="intern">{t.intern}</option><option value="entry">{t.entry}</option><option value="junior">{t.junior}</option></select></label>
          </div>
          <label className="upload-zone career-upload-zone"><FileText aria-hidden="true" /><strong>{t.uploadTitle}</strong><span>{t.uploadDesc}</span><span className="button button-outline upload-button">{t.browse}</span><span className="file-name">{cvFile?.name ?? t.noFile}</span><span className="career-file-hint">{t.fileHint}</span><input aria-label={t.uploadTitle} type="file" accept="application/pdf,.pdf" onChange={handleFile} /></label>
          {fileError && <p className="form-error" role="alert">{fileError}</p>}
          {error && <p className="career-inline-error" role="alert">{error}</p>}
          <div className="career-setup-footer"><p className="career-privacy-note"><LockKeyhole aria-hidden="true" />{t.privacy}</p><button className="button button-primary" type="button" disabled={!role} onClick={startAssessment}>{t.runAnalysis}<ChevronRight aria-hidden="true" /></button></div>
          {savedAssessmentsError && <p className="career-inline-error" role="alert">{t.savedAssessmentsError}</p>}
          {savedDraft && <section className="career-saved-report" aria-labelledby="saved-draft-heading"><div><h2 id="saved-draft-heading">{t.savedDraft}</h2><p><strong>{savedDraft.role}</strong><span> · {t.question} {savedDraft.currentIndex + 1} {t.of} {savedDraft.assessment.questions.length}</span></p></div><button type="button" className="button button-outline" aria-label={`${t.resumeDraft}: ${savedDraft.role}`} onClick={() => resumeSavedDraft(savedDraft)}>{t.resumeDraft}<ArrowRight aria-hidden="true" /></button></section>}
          {latestSavedReport && <section className="career-saved-report" aria-labelledby="saved-assessment-heading"><div><h2 id="saved-assessment-heading">{t.savedAssessment}</h2><p><strong>{latestSavedReport.role}</strong><span> · {latestSavedReport.result.assessedLevel}</span></p></div><button type="button" className="button button-outline" aria-label={`${t.viewSavedAssessment}: ${latestSavedReport.role}`} onClick={() => { setResults(latestSavedReport.result); setAssessmentRecordId(latestSavedReport.id); setStage("results"); setError("") }}>{t.viewSavedAssessment}<ArrowRight aria-hidden="true" /></button></section>}
          <div className="career-assessment-meta"><span><CheckCircle2 aria-hidden="true" />{t.levelNote}</span><span><BrainCircuit aria-hidden="true" />{t.questionTypes}</span></div>
        </section>
      </div>
    )
  }

  if (stage === "generating" || stage === "evaluating") {
    const isGenerating = stage === "generating"
    return (
      <section className="career-loading-panel" aria-live="polite" aria-busy="true">
        <div className="career-loading-orb"><LoaderCircle aria-hidden="true" /></div>
        <p className="eyebrow">{t.assessmentEyebrow}</p>
        <h1>{isGenerating ? t.loadingTitle : t.evaluatingTitle}</h1>
        <p>{isGenerating ? t.loadingBody : t.evaluatingBody}</p>
        <div className="career-loading-steps"><span><Check aria-hidden="true" />{t.loadingStep1}</span><span><Sparkles aria-hidden="true" />{isGenerating ? t.loadingStep2 : t.loadingStep3}</span><span><LoaderCircle aria-hidden="true" />{isGenerating ? t.loadingStep3 : t.loadingStep2}</span></div>
      </section>
    )
  }

  if (!assessment) return null

  if (stage === "assessment") {
    const question = assessment.questions[questionIndex]
    const answer = responses[question.id] ?? ""
    const isLast = questionIndex === assessment.questions.length - 1
    const progressValue = Math.round(((questionIndex + 1) / assessment.questions.length) * 100)
    return (
      <div className="view-stack career-assessment-view">
        <div className="page-intro"><div><p className="eyebrow">{t.assessmentEyebrow}</p><h1>{t.assessmentTitle}</h1><p className="muted">{t.assessmentIntro}</p></div><span className="intro-icon"><BrainCircuit aria-hidden="true" /></span></div>
        <div className="career-assessment-context"><span><Sparkles aria-hidden="true" />{t.tailored} {role} · {level === "intern" ? t.intern : level === "junior" ? t.junior : t.entry}</span><span className={`career-mode-badge mode-${assessment.mode}`}>{assessment.mode === "prototype" ? t.prototypeMode : t.aiMode}</span><span>{assessment.extractedSkills.length ? `${assessment.extractedSkills.length} ${lang === "ar" ? "مؤشرات من السيرة" : "CV skill signals"}` : t.noCvContext}</span></div>
        {assessment.mode === "prototype" && <p className="career-prototype-note">{t.prototypeNote}</p>}
        <section className="panel career-question-panel">
          <div className="career-progress-header"><span>{t.question} {questionIndex + 1} {t.of} {assessment.questions.length}</span><span>{progressValue}%</span></div>
          <div className="career-progress-track" role="progressbar" aria-label={t.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressValue}><span style={{ width: `${progressValue}%` }} /></div>
          <div className="career-question-meta"><span className="career-question-type">{t.type[question.type]}</span><span className="career-question-skill">{question.skill}</span></div>
          <h2 className="career-question-prompt">{question.prompt}</h2>
          {question.cvConnection && <p className="career-question-connection"><Lightbulb aria-hidden="true" />{question.cvConnection}</p>}
          {error && <p className="career-inline-error" role="alert">{error}</p>}
          {assessmentRecordId && saveStatus === "saving" && <p className="career-progress-saving" role="status">{t.savingAnswers}</p>}
          {assessmentRecordId && saveStatus === "saved" && <p className="career-progress-saving" role="status">{t.answersSaved}</p>}
          {question.type === "multiple-choice" ? (
            <fieldset className="career-answer-options"><legend className="sr-only">{question.prompt}</legend>{question.options.map((option, index) => <label className={`career-answer-option ${answer === option ? "is-selected" : ""}`} key={`${question.id}-${index}`}><input type="radio" name={question.id} value={option} checked={answer === option} onChange={() => updateResponse(question.id, option)} /><span className="career-answer-marker">{String.fromCharCode(65 + index)}</span><span>{option}</span></label>)}</fieldset>
          ) : (
            <label className="career-response-field"><span className="sr-only">{question.prompt}</span><textarea maxLength={1000} rows={5} value={answer} onChange={(event) => updateResponse(question.id, event.target.value)} placeholder={t.responsePlaceholder} /></label>
          )}
          <div className="career-question-actions"><button type="button" className="button button-outline" onClick={() => { void (questionIndex === 0 ? leaveAssessment() : moveToQuestion(questionIndex - 1)) }}><ArrowLeft aria-hidden="true" />{questionIndex === 0 ? t.cancel : t.previous}</button><button type="button" className="button button-primary" disabled={!answer.trim()} onClick={() => { void (isLast ? reviewAnswers() : moveToQuestion(questionIndex + 1)) }}>{isLast ? t.review : t.next}<ArrowRight aria-hidden="true" /></button></div>
        </section>
      </div>
    )
  }

  return (
    <div className="view-stack career-review-view">
      <div className="page-intro"><div><p className="eyebrow">{t.reviewEyebrow}</p><h1>{t.reviewTitle}</h1><p className="muted">{t.reviewIntro}</p></div><span className="intro-icon"><CheckCircle2 aria-hidden="true" /></span></div>
      <section className="career-review-list" aria-label={t.reviewTitle}>
        {assessment.questions.map((question, index) => <ReviewAnswer key={question.id} question={question} answer={responses[question.id]} index={index} copy={t} onEdit={() => { setQuestionIndex(index); setStage("assessment"); setError("") }} />)}
      </section>
      {error && <p className="career-inline-error" role="alert">{error}</p>}
      <div className="career-review-footer"><p className="career-privacy-note"><LockKeyhole aria-hidden="true" />{t.uploadPrivacy}</p><button type="button" className="button button-primary" disabled={assessment.questions.some((question) => !responses[question.id]?.trim())} onClick={evaluateAnswers}>{t.submit}<ArrowRight aria-hidden="true" /></button></div>
    </div>
  )
}

function ReviewAnswer({ question, answer, index, copy: t, onEdit }: { question: CareerAssessmentQuestion; answer: string; index: number; copy: AssessmentCopy; onEdit: () => void }) {
  return (
    <article className="career-review-item">
      <div className="career-review-question"><span>{String(index + 1).padStart(2, "0")}</span><div><small>{t.type[question.type]} · {question.skill}</small><h2>{question.prompt}</h2></div></div>
      <p className={`career-review-response ${answer ? "" : "is-empty"}`}>{answer || t.unanswered}</p>
      <button type="button" className="career-review-edit" onClick={onEdit}>{t.edit}<ArrowRight aria-hidden="true" /></button>
    </article>
  )
}
