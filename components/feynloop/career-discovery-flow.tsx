"use client"

import { useEffect, useMemo, useState } from "react"
import useSWR from "swr"
import { ArrowLeft, ArrowRight, BarChart3, CheckCircle2, Compass, Database, Palette, Server, Sparkles, Target } from "lucide-react"
import { ASSESSMENT_QUESTIONS, CAREER_SCORE_WEIGHTS, DISCOVERY_TRACKS, PERSONALITY_AFFINITY, PERSONALITY_QUESTIONS, scoreAssessment } from "./career-discovery-data"
import type { Language } from "./types"

type AssessmentPhase = "assessment" | "summary" | "results"
type StoredAssessment = {
  authenticated: boolean
  progress: {
    phase: AssessmentPhase | "personality" | "practical"
    answers: { version?: number; personality: number[]; practical: Record<string, number>; currentQuestion?: number }
    scores: Record<string, { personality: number; practical: number; compatibility: number }>
  } | null
}

const fetchProgress = async (url: string): Promise<StoredAssessment> => {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error("Assessment progress unavailable")
  return response.json()
}

const trackIcons = [BarChart3, Database, Compass, Server, Palette]

export function CareerDiscoveryFlow({ lang, onChooseCareer }: { lang: Language; onChooseCareer: (career: string) => Promise<void> }) {
  const ar = lang === "ar"
  const [phase, setPhase] = useState<AssessmentPhase>("assessment")
  const [started, setStarted] = useState(false)
  const [personality, setPersonality] = useState<number[]>([])
  const [practical, setPractical] = useState<Record<string, number>>({})
  const [questionIndex, setQuestionIndex] = useState(0)
  const [saveError, setSaveError] = useState("")
  const [savingCareer, setSavingCareer] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const { data: saved } = useSWR<StoredAssessment>("/api/career-discovery", fetchProgress)
  const currentQuestion = ASSESSMENT_QUESTIONS[questionIndex]
  const answeredCount = personality.filter((answer) => answer !== undefined).length + Object.keys(practical).length
  const progressPercent = Math.round((answeredCount / ASSESSMENT_QUESTIONS.length) * 100)

  useEffect(() => {
    if (!saved || hydrated) return
    setHydrated(true)
    const progress = saved.progress
    if (!saved.authenticated || !progress || progress.answers.version !== 2) return
    const storedPersonality = progress.answers.personality ?? []
    const storedPractical = progress.answers.practical ?? {}
    const validPractical = Object.fromEntries(DISCOVERY_TRACKS
      .filter((track) => Number.isInteger(storedPractical[track.id]) && storedPractical[track.id] >= 0 && storedPractical[track.id] <= 3)
      .map((track) => [track.id, storedPractical[track.id]]))
    setPersonality(storedPersonality.slice(0, PERSONALITY_QUESTIONS.length))
    setPractical(validPractical)
    const cursor = Math.max(0, Math.min(progress.answers.currentQuestion ?? 0, ASSESSMENT_QUESTIONS.length - 1))
    setQuestionIndex(cursor)
    if (progress.phase === "summary" && storedPersonality.length === PERSONALITY_QUESTIONS.length && Object.keys(validPractical).length === DISCOVERY_TRACKS.length) {
      setQuestionIndex(ASSESSMENT_QUESTIONS.length - 1)
      setPhase("summary")
      setStarted(true)
    } else if (storedPersonality.length || Object.keys(validPractical).length) {
      setStarted(true)
    }
  }, [saved, hydrated])

  const saveProgress = async (nextPersonality: number[], nextPractical: Record<string, number>, currentQuestionIndex: number, completed = false) => {
    setSaveError("")
    try {
      const response = await fetch("/api/career-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase: completed ? "summary" : "assessment",
          answers: { version: 2, personality: nextPersonality, practical: nextPractical, currentQuestion: currentQuestionIndex },
          completed,
        }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        setSaveError(result?.error ?? (ar ? "تعذر حفظ تقدمك. حاول مجدداً." : "Your progress could not be saved. Please try again."))
        return false
      }
      if (result?.saved === false && saved?.authenticated) {
        setSaveError(ar ? "تعذر حفظ تقدمك في حسابك. حاول مجدداً." : "Your progress was not saved to your account. Please try again.")
        return false
      }
      if (result?.saved === false) {
        setSaveError(ar ? "يمكنك إكمال التقييم الآن، لكن يلزم تسجيل الدخول لحفظ تقدمك بين الزيارات." : "You can finish this assessment now, but sign in to save progress between visits.")
      }
      return true
    } catch {
      setSaveError(ar ? "تعذر حفظ تقدمك. حاول مجدداً." : "Your progress could not be saved. Please try again.")
      return false
    }
  }

  const scores = useMemo(() => scoreAssessment(personality, practical), [personality, practical])

  const selectAnswer = async (answer: number) => {
    if (!currentQuestion) return
    let nextPersonality = personality
    let nextPractical = practical
    if (currentQuestion.kind === "personality") {
      nextPersonality = [...personality]
      nextPersonality[currentQuestion.personalityIndex] = answer
      setPersonality(nextPersonality)
    } else {
      nextPractical = { ...practical, [currentQuestion.trackId]: answer }
      setPractical(nextPractical)
    }
    await saveProgress(nextPersonality, nextPractical, questionIndex)
  }

  const continueAssessment = async () => {
    if (!currentQuestion) return
    const selectedAnswer = currentQuestion.kind === "personality"
      ? personality[currentQuestion.personalityIndex]
      : practical[currentQuestion.trackId]
    if (selectedAnswer === undefined) return
    const nextIndex = questionIndex + 1
    if (nextIndex >= ASSESSMENT_QUESTIONS.length) {
      const savedSuccessfully = await saveProgress(personality, practical, questionIndex, true)
      if (savedSuccessfully) setPhase("summary")
      return
    }
    const savedSuccessfully = await saveProgress(personality, practical, nextIndex)
    if (savedSuccessfully) setQuestionIndex(nextIndex)
  }

  const goBack = async () => {
    if (questionIndex === 0) return
    const previousIndex = questionIndex - 1
    const savedSuccessfully = await saveProgress(personality, practical, previousIndex)
    if (savedSuccessfully) setQuestionIndex(previousIndex)
  }

  const labels = {
    en: {
      title: "Discover your direction",
      intro: "A practical, beginner-friendly journey that combines how you think with how you solve real-world challenges.",
      startTitle: "One journey. Twelve questions.",
      startBody: "Explore seven everyday thinking scenarios and five practical challenges, mixed into one continuous assessment. No professional experience required.",
      begin: "Begin assessment",
      question: "Question",
      of: "of",
      continue: "Continue",
      back: "Back",
      scenario: "Scenario",
      thinking: "Thinking & work style",
      titlePersonality: "How do you usually approach it?",
      titlePractical: "What is the best next step?",
      completeTitle: "Your assessment is complete",
      completeBody: "Your recommendations combine your thinking patterns with your results in all five practical scenarios.",
      seeResults: "See my recommendations",
      resultsTitle: "Your Top 3 Career Matches",
      personalityScore: "Thinking profile",
      practicalScore: "Practical challenge",
      why: "Why it may fit",
      develop: "Skills to explore",
      working: "A day in this field",
      explore: "Explore This Career",
      retake: "Start over",
      saveNote: "Your progress is saved privately to your account.",
      saveError: "Progress could not be saved right now.",
      disclaimer: "A starting point for exploration—not a diagnosis or a limit on your potential.",
      match: "compatibility",
      skillEvidence: "Practical evidence",
      strengths: "Thinking evidence",
      correct: "Best response selected",
      revisit: "A different approach may be worth exploring",
      signInNote: "Sign in to save your progress between visits.",
    },
    ar: {
      title: "اكتشف اتجاهك",
      intro: "رحلة عملية مناسبة للمبتدئين تجمع بين طريقة تفكيرك وكيفية حل التحديات الواقعية.",
      startTitle: "رحلة واحدة. اثنا عشر سؤالاً.",
      startBody: "استكشف سبعة مواقف يومية للتفكير وخمسة تحديات عملية ضمن تقييم متواصل واحد. لا تحتاج إلى خبرة مهنية.",
      begin: "ابدأ التقييم",
      question: "السؤال",
      of: "من",
      continue: "متابعة",
      back: "رجوع",
      scenario: "سيناريو",
      thinking: "التفكير وأسلوب العمل",
      titlePersonality: "كيف تتعامل معه عادةً؟",
      titlePractical: "ما الخطوة التالية الأفضل؟",
      completeTitle: "اكتمل تقييمك",
      completeBody: "تجمع توصياتك بين أنماط تفكيرك ونتائجك في السيناريوهات العملية الخمسة.",
      seeResults: "اعرض توصياتي المهنية",
      resultsTitle: "أفضل ٣ مسارات مهنية لك",
      personalityScore: "ملف التفكير",
      practicalScore: "التحدي العملي",
      why: "لماذا قد يناسبك",
      develop: "مهارات لاستكشافها",
      working: "طبيعة العمل",
      explore: "استكشف هذا المسار",
      retake: "ابدأ من جديد",
      saveNote: "يُحفظ تقدمك في حسابك بشكل خاص.",
      saveError: "تعذر حفظ التقدم الآن.",
      disclaimer: "نقطة بداية للاستكشاف، وليست تشخيصاً أو حكماً على إمكاناتك.",
      match: "التوافق",
      skillEvidence: "دليل عملي",
      strengths: "دليل التفكير",
      correct: "اخترت الاستجابة الأنسب",
      revisit: "قد يفيدك استكشاف نهج مختلف",
      signInNote: "سجّل الدخول لحفظ تقدمك بين الزيارات.",
    },
  }[lang]

  const resultInsights: Record<string, { en: [string, string, string]; ar: [string, string, string] }> = {
    "Data Analyst": { en: ["You enjoy turning evidence into useful choices.", "Explore spreadsheets, SQL, and clear data storytelling.", "Compare datasets, summarize findings, and help teams decide."], ar: ["تستمتع بتحويل الأدلة إلى خيارات مفيدة.", "استكشف الجداول وSQL وسرد البيانات بوضوح.", "قارن البيانات ولخّص النتائج وساعد الفرق على اتخاذ القرار."] },
    "Data Engineer": { en: ["You show interest in dependable systems and data quality.", "Explore SQL, Python, pipelines, and validation.", "Build reliable data flows that make information ready to use."], ar: ["تبدي اهتماماً بالأنظمة الموثوقة وجودة البيانات.", "استكشف SQL وPython وخطوط البيانات والتحقق.", "ابنِ تدفقات بيانات موثوقة تجعل المعلومات جاهزة للاستخدام."] },
    "Frontend Developer": { en: ["You notice how people experience interactive screens.", "Explore HTML, CSS, JavaScript, and responsive design.", "Turn ideas into accessible interfaces that work across devices."], ar: ["تلاحظ تجربة الناس مع الشاشات التفاعلية.", "استكشف HTML وCSS وJavaScript والتصميم المتجاوب.", "حوّل الأفكار إلى واجهات ميسّرة تعمل على مختلف الأجهزة."] },
    "Backend Developer": { en: ["You lean toward the logic and reliability behind applications.", "Explore APIs, databases, and server-side programming.", "Build the services and data operations that power applications."], ar: ["تميل إلى المنطق والموثوقية خلف التطبيقات.", "استكشف واجهات API وقواعد البيانات والبرمجة الخلفية.", "ابنِ الخدمات وعمليات البيانات التي تشغّل التطبيقات."] },
    "UI/UX Designer": { en: ["You prioritize people’s needs and clear, inclusive journeys.", "Explore user research, interaction design, and accessibility.", "Understand user needs and shape simple, inclusive product experiences."] , ar: ["تعطي الأولوية لاحتياجات الناس والرحلات الواضحة والشاملة.", "استكشف بحث المستخدم وتصميم التفاعل وإمكانية الوصول.", "افهم احتياجات المستخدم وصمّم تجارب منتجات بسيطة وشاملة."] },
  }

  const chooseCareer = async (role: string) => {
    setSavingCareer(role)
    setSaveError("")
    try {
      await onChooseCareer(role)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : (ar ? "تعذر حفظ المسار المهني." : "Your career path could not be saved."))
    } finally {
      setSavingCareer(null)
    }
  }

  const restart = async () => {
    setPhase("assessment")
    setStarted(false)
    setQuestionIndex(0)
    setPersonality([])
    setPractical({})
    await saveProgress([], {}, 0)
  }

  const currentAnswer = currentQuestion?.kind === "personality"
    ? personality[currentQuestion.personalityIndex]
    : currentQuestion?.kind === "practical" ? practical[currentQuestion.trackId] : undefined

  return (
    <div className="view-stack career-discovery">
      <div className="page-intro">
        <div>
          <p className="eyebrow">{ar ? "اكتشاف مهني عملي" : "PRACTICAL CAREER DISCOVERY"}</p>
          <h1>{labels.title}</h1>
          <p className="muted">{labels.intro}</p>
        </div>
        <span className="intro-icon"><Compass aria-hidden="true" /></span>
      </div>

      {phase === "assessment" && started && <div className="discovery-progress">
        <div className="discovery-progress-copy"><span>{labels.question} {Math.min(questionIndex + 1, ASSESSMENT_QUESTIONS.length)} {labels.of} {ASSESSMENT_QUESTIONS.length}</span><strong>{progressPercent}%</strong></div>
        <div className="discovery-progress-track" role="progressbar" aria-label={ar ? "تقدم التقييم" : "Assessment progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPercent}><span style={{ width: `${progressPercent}%` }} /></div>
      </div>}

      {phase === "assessment" && !started && <section className="panel assessment-intro discovery-intro">
        <div className="assessment-symbol"><Target aria-hidden="true" /></div>
        <div className="assessment-body">
          <span className="demo-tag inline-tag"><Sparkles size={12} />{ar ? "١٢ سؤالاً في رحلة متواصلة" : "12 QUESTIONS · ONE CONTINUOUS JOURNEY"}</span>
          <h2>{labels.startTitle}</h2>
          <p className="muted">{labels.startBody}</p>
          <div className="assessment-meta"><span><CheckCircle2 size={15} />7 {ar ? "أسئلة تفكير" : "thinking questions"}</span><span><BarChart3 size={15} />5 {ar ? "تحديات عملية" : "practical challenges"}</span><span><Sparkles size={15} />{ar ? "توصيات مبنية على إجاباتك" : "Answer-based matches"}</span></div>
          <button className="button button-primary" onClick={() => { setStarted(true); setQuestionIndex(0) }}>{labels.begin}<ArrowRight size={16} /></button>
        </div>
      </section>}

      {phase === "assessment" && started && currentQuestion && <section className="panel discovery-question-card" key={currentQuestion.id}>
        <div className="discovery-card-top"><span className="discovery-phase-tag">{currentQuestion.kind === "personality" ? currentQuestion.group[lang] : labels.scenario}</span><span>{questionIndex + 1} {labels.of} {ASSESSMENT_QUESTIONS.length}</span></div>
        <h2>{currentQuestion.kind === "personality" ? labels.titlePersonality : labels.titlePractical}</h2>
        <p className="discovery-question-prompt">{currentQuestion.prompt[lang]}</p>
        {currentQuestion.kind === "practical" && currentQuestion.dataTable && <pre className="discovery-data-table" dir="auto">{currentQuestion.dataTable[lang]}</pre>}
        <div className="discovery-answer-options">
          {currentQuestion.options[lang].map((option, optionIndex) => <button type="button" className={`answer-option ${currentAnswer === optionIndex ? "selected" : ""}`} key={option} aria-pressed={currentAnswer === optionIndex} onClick={() => void selectAnswer(optionIndex)}><span className="answer-radio">{currentAnswer === optionIndex && <span />}</span><span>{option}</span><ArrowRight size={15} aria-hidden="true" /></button>)}
        </div>
        <div className="assessment-actions">
          <button className="button button-quiet" disabled={questionIndex === 0} onClick={() => void goBack()}><ArrowLeft size={15} />{labels.back}</button>
          <button className="button button-primary" disabled={currentAnswer === undefined} onClick={() => void continueAssessment()}>{questionIndex === ASSESSMENT_QUESTIONS.length - 1 ? (ar ? "إنهاء التقييم" : "Finish assessment") : labels.continue}<ArrowRight size={16} /></button>
        </div>
      </section>}

      {phase === "summary" && <section className="panel discovery-summary">
        <span className="discovery-summary-icon"><CheckCircle2 aria-hidden="true" /></span><p className="eyebrow">{ar ? "اكتمل التقييم" : "ASSESSMENT COMPLETE"}</p>
        <h2>{labels.completeTitle}</h2><p className="muted">{labels.completeBody}</p>
        <p className="discovery-score-note">{ar ? "أنماط التفكير ٤٠٪" : `Thinking profile ${CAREER_SCORE_WEIGHTS.personality * 100}%`} <span>·</span> {ar ? "الأداء العملي ٦٠٪" : `Practical performance ${CAREER_SCORE_WEIGHTS.practical * 100}%`}</p>
        <button className="button button-primary" onClick={() => setPhase("results")}>{labels.seeResults}<ArrowRight size={16} /></button>
      </section>}

      {phase === "results" && <>
        <div className="discovery-results-heading"><div><p className="eyebrow">{ar ? "منظور متكامل لإجاباتك" : "A COMBINED VIEW OF YOUR ANSWERS"}</p><h2>{labels.resultsTitle}</h2></div><button type="button" className="button button-quiet" onClick={() => void restart()}>{labels.retake}</button></div>
        <section className="discovery-results-grid">
          {scores.slice(0, 3).map((score, index) => {
            const trackIndex = DISCOVERY_TRACKS.findIndex((entry) => entry.id === score.role)
            const track = DISCOVERY_TRACKS[trackIndex]
            const Icon = trackIcons[trackIndex]
            const insight = resultInsights[score.role][lang]
            const practicalQuestion = track.questions[0]
            const practicalCorrect = practical[track.id] === practicalQuestion.answer
            const strongestPersonality = PERSONALITY_QUESTIONS.map((question) => ({ question, answer: personality[question.personalityIndex], affinity: PERSONALITY_AFFINITY[track.id][question.personalityIndex] }))
              .filter((signal) => signal.answer !== undefined)
              .sort((first, second) => Number(second.answer === second.affinity) - Number(first.answer === first.affinity))[0]
            const thinkingEvidence = strongestPersonality
              ? `${strongestPersonality.question.group[lang]}: ${strongestPersonality.question.options[lang][strongestPersonality.answer]}`
              : insight[0]
            const practicalEvidence = practicalCorrect
              ? `${labels.correct}: ${practicalQuestion.skill[lang]}`
              : `${labels.revisit}: ${practicalQuestion.options[lang][practical[track.id]] ?? practicalQuestion.skill[lang]}`
            return <article className={`discovery-result-card ${index === 0 ? "leading" : ""}`} key={score.role}>
              <div className="discovery-result-top"><span className={`discovery-track-icon track-${track.color}`}><Icon aria-hidden="true" /></span><span className="discovery-rank">{String(index + 1).padStart(2, "0")}</span></div>
              <h3>{track.label[lang]}</h3><div className="discovery-compatibility"><strong>{score.compatibility}%</strong><span>{labels.match}</span></div>
              <div className="discovery-result-metrics"><span>{labels.personalityScore}<strong>{score.personality}%</strong></span><span>{labels.practicalScore}<strong>{score.practical}%</strong></span></div>
              <div className="discovery-result-detail"><strong>{labels.why}</strong><p>{insight[0]}</p><strong>{labels.strengths}</strong><p>{thinkingEvidence}</p><strong>{labels.skillEvidence}</strong><p>{practicalEvidence}</p><strong>{labels.develop}</strong><p>{insight[1]}</p><strong>{labels.working}</strong><p>{insight[2]}</p></div>
              <button type="button" className="button button-secondary" disabled={savingCareer === track.id} onClick={() => void chooseCareer(track.id)}>{savingCareer === track.id ? (ar ? "جارٍ الحفظ..." : "Saving...") : labels.explore}<ArrowRight size={15} /></button>
            </article>
          })}
        </section>
        <p className="discovery-disclaimer">{labels.disclaimer}</p>
      </>}

      {saveError && <p className="form-error" role="status">{saveError}</p>}
      {saved?.authenticated && phase !== "results" && <p className="discovery-save-note">{labels.saveNote}</p>}
      {!saved?.authenticated && phase !== "results" && started && <p className="discovery-save-note">{labels.signInNote}</p>}
    </div>
  )
}
