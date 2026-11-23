"use client"

import { useEffect, useMemo, useState } from "react"
import useSWR from "swr"
import { ArrowLeft, ArrowRight, BarChart3, Check, CheckCircle2, Compass, Database, Palette, Server, Sparkles, Target } from "lucide-react"
import { CAREER_SCORE_WEIGHTS, DISCOVERY_TRACKS, PERSONALITY_AFFINITY } from "./career-discovery-data"
import { questionSet } from "./discover-view"
import type { Language } from "./types"

type Phase = "personality" | "practical" | "summary" | "results"
type StoredAssessment = { authenticated: boolean; progress: { phase: Phase; answers: { personality: number[]; practical: Record<string, number> }; scores: Record<string, { personality: number; practical: number; compatibility: number }> } | null }
const fetchProgress = async (url: string): Promise<StoredAssessment> => {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error("Assessment progress unavailable")
  return response.json()
}
const trackIcons = [BarChart3, Database, Compass, Server, Palette]

export function CareerDiscoveryFlow({ lang, onChooseCareer }: { lang: Language; onChooseCareer: (career: string) => Promise<void> }) {
  const ar = lang === "ar"
  const [phase, setPhase] = useState<Phase>("personality")
  const [started, setStarted] = useState(false)
  const [personality, setPersonality] = useState<number[]>([])
  const [practical, setPractical] = useState<Record<string, number>>({})
  const [questionIndex, setQuestionIndex] = useState(0)
  const [saveError, setSaveError] = useState("")
  const [savingCareer, setSavingCareer] = useState<string | null>(null)
  const { data: saved } = useSWR<StoredAssessment>("/api/career-discovery", fetchProgress)
  const totalQuestions = 5 + DISCOVERY_TRACKS.reduce((sum, track) => sum + track.questions.length, 0)
  const currentTrack = phase === "practical" ? Math.floor(questionIndex / 4) : 0
  const trackQuestionIndex = questionIndex % 4
  const track = DISCOVERY_TRACKS[currentTrack]
  const question = track?.questions[trackQuestionIndex]
  const answeredCount = Object.keys(practical).length
  const progressPercent = Math.round(((personality.length + answeredCount) / totalQuestions) * 100)

  useEffect(() => {
    if (!saved?.progress) return
    setPersonality(saved.progress.answers.personality ?? [])
    setStarted((saved.progress.answers.personality?.length ?? 0) > 0)
    setPractical(saved.progress.answers.practical ?? {})
    if (saved.progress.phase === "personality") setQuestionIndex(Math.min(saved.progress.answers.personality?.length ?? 0, 4))
    if (saved.progress.phase === "practical" && (saved.progress.answers.personality?.length ?? 0) === 5) {
      setPhase("practical")
      const firstUnanswered = DISCOVERY_TRACKS.flatMap((item) => item.questions.map((_, index) => `${item.id}:${index}`)).findIndex((key) => saved.progress?.answers.practical[key] === undefined)
      setQuestionIndex(firstUnanswered < 0 ? 19 : firstUnanswered)
    }
    if (saved.progress.phase === "summary" && Object.keys(saved.progress.answers.practical ?? {}).length === 20) setPhase("summary")
    if (saved.progress.phase === "personality") setPhase("personality")
  }, [saved])

  const saveProgress = async (nextPhase: Phase, nextPersonality: number[], nextPractical: Record<string, number>, completed = false) => {
    setSaveError("")
    try {
      const response = await fetch("/api/career-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase: completed ? "summary" : nextPhase, answers: { personality: nextPersonality, practical: nextPractical }, completed }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) throw new Error(result?.error ?? (ar ? "تعذر حفظ تقدمك. حاول مجدداً." : "Your progress could not be saved. Please try again."))
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : (ar ? "تعذر حفظ تقدمك." : "Progress could not be saved."))
    }
  }

  const scores = useMemo(() => DISCOVERY_TRACKS.map((item, trackIndex) => {
    const personalityPoints = personality.reduce((sum, answer, index) => sum + (PERSONALITY_AFFINITY[trackIndex][index] === answer ? 1 : PERSONALITY_AFFINITY[trackIndex][index] === (answer + 1) % 4 ? 0.5 : 0), 0)
    const personalityScore = Math.round((personalityPoints / personality.length) * 100) || 0
    const answers = item.questions.map((_, index) => practical[`${item.id}:${index}`])
    const practicalScore = Math.round((answers.reduce((sum, answer, index) => sum + (answer === item.questions[index].answer ? 1 : 0), 0) / item.questions.length) * 100)
    return { role: item.id, personality: personalityScore, practical: practicalScore, compatibility: Math.round(personalityScore * CAREER_SCORE_WEIGHTS.personality + practicalScore * CAREER_SCORE_WEIGHTS.practical) }
  }).sort((a, b) => b.compatibility - a.compatibility), [personality, practical])

  const beginPractical = async () => {
    setPhase("practical")
    setQuestionIndex(0)
    await saveProgress("practical", personality, practical)
  }

  const choosePersonality = async (answer: number) => {
    const nextAnswers = [...personality.slice(0, questionIndex), answer]
    setPersonality(nextAnswers)
    if (questionIndex < 4) {
      setQuestionIndex(questionIndex + 1)
      await saveProgress("personality", nextAnswers, practical)
      return
    }
    await saveProgress("practical", nextAnswers, practical)
    setPhase("practical")
    setQuestionIndex(0)
  }

  const setPracticalAnswer = (answer: number) => setPractical((current) => ({ ...current, [`${track.id}:${trackQuestionIndex}`]: answer }))
  const movePractical = async (direction: -1 | 1) => {
    await saveProgress("practical", personality, practical)
    const nextIndex = questionIndex + direction
    if (nextIndex < 0) {
      setPhase("personality")
      setQuestionIndex(4)
      return
    }
    if (nextIndex >= 20) {
      const finalScores = DISCOVERY_TRACKS.map((item, index) => {
        const points = personality.reduce((sum, answer, q) => sum + (PERSONALITY_AFFINITY[index][q] === answer ? 1 : PERSONALITY_AFFINITY[index][q] === (answer + 1) % 4 ? 0.5 : 0), 0)
        const personalityScore = Math.round((points / personality.length) * 100) || 0
        const practicalScore = Math.round((item.questions.reduce((sum, _, q) => sum + (practical[`${item.id}:${q}`] === item.questions[q].answer ? 1 : 0), 0) / item.questions.length) * 100)
        return { role: item.id, personality: personalityScore, practical: practicalScore, compatibility: Math.round(personalityScore * CAREER_SCORE_WEIGHTS.personality + practicalScore * CAREER_SCORE_WEIGHTS.practical) }
      })
      await saveProgress("summary", personality, practical, true)
      setPhase("summary")
      return
    }
    setQuestionIndex(nextIndex)
  }

  const labels = {
    en: { title: "Discover your direction", intro: "A thoughtful assessment that combines how you like to work with practical, beginner-friendly challenges.", startTitle: "Start with what makes you, you", startBody: "Answer five short questions about your interests, strengths, problem-solving style, and the work you enjoy. Your answers are saved as you go when you are signed in.", begin: "Begin assessment", phase1: "PERSONALITY & INTERESTS", phase2: "PRACTICAL CAREER EXPLORATION", question: "Question", next: "Continue", back: "Back", personalTitle: "What kind of work draws you in?", practicalTitle: "Let’s Discover How You Think", practicalSubtitle: "Explore five career fields through simple practical challenges. No professional experience required.", instructions: "Each field has four short scenarios. Choose the response that best reflects your approach—this is about reasoning, not prior study.", completeTitle: "You explored all five career fields", completeBody: "Review your progress across all 20 practical challenges. Your top three matches are calculated only now, using both assessment phases.", seeResults: "Generate my recommendations", resultsTitle: "Your Top 3 Career Matches", compare: "Compare your leading paths", personalityScore: "Personality & interest", practicalScore: "Practical assessment", why: "Why it may fit", working: "A day in this field", develop: "Skills to explore", explore: "Explore This Career", retake: "Start over", saveNote: "Progress is saved privately to your account when you are signed in.", saveError: "Progress could not be saved right now.", disclaimer: "A starting point for exploration—not a diagnosis or a limit on your potential.", match: "compatibility", of: "of", sections: "Five fields, all explored", complete: "Complete" },
    ar: { title: "اكتشف اتجاهك", intro: "تقييم يجمع بين تفضيلاتك في العمل وتحديات عملية مناسبة للمبتدئين.", startTitle: "ابدأ بما يميزك", startBody: "أجب عن خمسة أسئلة قصيرة حول اهتماماتك ونقاط قوتك وطريقتك في حل المشكلات والعمل الذي تستمتع به. يُحفظ تقدمك أثناء التقييم عند تسجيل الدخول.", begin: "ابدأ التقييم", phase1: "الاهتمامات والتفضيلات", phase2: "استكشاف مهني عملي", question: "السؤال", next: "متابعة", back: "رجوع", personalTitle: "ما نوع العمل الذي يجذبك؟", practicalTitle: "لنكتشف طريقة تفكيرك", practicalSubtitle: "استكشف خمسة مجالات مهنية عبر تحديات عملية بسيطة. لا تحتاج إلى خبرة مهنية.", instructions: "يضم كل مجال أربعة مواقف قصيرة. اختر الاستجابة التي تعكس طريقتك؛ نقيس التفكير لا الدراسة السابقة.", completeTitle: "استكشفت المجالات المهنية الخمسة", completeBody: "راجع تقدمك في التحديات العملية العشرين. لا تُحسب أفضل ثلاثة مسارات إلا الآن باستخدام المرحلتين.", seeResults: "اعرض توصياتي المهنية", resultsTitle: "أفضل ٣ مسارات مهنية لك", compare: "قارن المسارات الأقرب إليك", personalityScore: "الاهتمامات والتفضيلات", practicalScore: "التقييم العملي", why: "لماذا قد يناسبك", working: "طبيعة العمل", develop: "مهارات لاستكشافها", explore: "استكشف هذا المسار", retake: "ابدأ من جديد", saveNote: "يُحفظ تقدمك في حسابك بشكل خاص عند تسجيل الدخول.", saveError: "تعذر حفظ التقدم الآن.", disclaimer: "نقطة بداية للاستكشاف، وليست تشخيصاً أو حكماً على إمكاناتك.", match: "التوافق", of: "من", sections: "استكشاف المجالات الخمسة", complete: "مكتمل" },
  }[lang]

  const resultInsights: Record<string, { en: [string, string, string]; ar: [string, string, string] }> = {
    "Data Analyst": { en: ["You enjoy turning evidence into useful choices.", "Explore spreadsheets, SQL, and clear data storytelling.", "Compare datasets, summarize findings, and help teams decide."], ar: ["تستمتع بتحويل الأدلة إلى خيارات مفيدة.", "استكشف الجداول وSQL وسرد البيانات بوضوح.", "قارن البيانات ولخّص النتائج وساعد الفرق على اتخاذ القرار."] },
    "Data Engineer": { en: ["You show interest in dependable systems and data quality.", "Explore SQL, Python, pipelines, and validation.", "Build reliable data flows that make information ready to use."], ar: ["تبدي اهتماماً بالأنظمة الموثوقة وجودة البيانات.", "استكشف SQL وPython وخطوط البيانات والتحقق.", "ابنِ تدفقات بيانات موثوقة تجعل المعلومات جاهزة للاستخدام."] },
    "Frontend Developer": { en: ["You notice how people experience interactive screens.", "Explore HTML, CSS, JavaScript, and responsive design.", "Turn ideas into accessible interfaces that work across devices."], ar: ["تلاحظ تجربة الناس مع الشاشات التفاعلية.", "استكشف HTML وCSS وJavaScript والتصميم المتجاوب.", "حوّل الأفكار إلى واجهات ميسّرة تعمل على مختلف الأجهزة."] },
    "Backend Developer": { en: ["You lean toward the logic and reliability behind applications.", "Explore APIs, databases, and server-side programming.", "Build the services and data operations that power applications."], ar: ["تميل إلى المنطق والموثوقية خلف التطبيقات.", "استكشف واجهات API وقواعد البيانات والبرمجة الخلفية.", "ابنِ الخدمات وعمليات البيانات التي تشغّل التطبيقات."] },
    "UI/UX Designer": { en: ["You prioritize people’s needs and clear, inclusive journeys.", "Explore user research, interaction design, and accessibility.", "Understand user needs and shape simple, inclusive product experiences."], ar: ["تعطي الأولوية لاحتياجات الناس والرحلات الواضحة والشاملة.", "استكشف بحث المستخدم وتصميم التفاعل وإمكانية الوصول.", "افهم احتياجات المستخدم وصمّم تجارب منتجات بسيطة وشاملة."] },
  }

  const chooseCareer = async (role: string) => {
    setSavingCareer(role)
    try { await onChooseCareer(role) } finally { setSavingCareer(null) }
  }

  const currentPersonalityAnswer = personality[questionIndex]
  const currentPracticalAnswer = question ? practical[`${track.id}:${trackQuestionIndex}`] : undefined

  return (
    <div className="view-stack career-discovery">
      <div className="page-intro"><div><p className="eyebrow">{ar ? "استكشاف مهني يجمع بين الشخصية والتطبيق" : "PERSONALITY MEETS PRACTICAL EXPLORATION"}</p><h1>{labels.title}</h1><p className="muted">{labels.intro}</p></div><span className="intro-icon"><Compass aria-hidden="true" /></span></div>
      {phase !== "results" && <div className="discovery-progress"><div className="discovery-progress-copy"><span>{phase === "personality" ? labels.phase1 : phase === "summary" ? labels.complete : labels.phase2}</span><strong>{progressPercent}%</strong></div><div className="discovery-progress-track" role="progressbar" aria-label={ar ? "تقدم التقييم" : "Assessment progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPercent}><span style={{ width: `${progressPercent}%` }} /></div></div>}

      {phase === "personality" && !started && <section className="panel assessment-intro discovery-intro"><div className="assessment-symbol"><Target aria-hidden="true" /></div><div className="assessment-body"><span className="demo-tag inline-tag"><Sparkles size={12} />{ar ? "تقييم من مرحلتين" : "TWO-PART ASSESSMENT"}</span><h2>{labels.startTitle}</h2><p className="muted">{labels.startBody}</p><div className="assessment-meta"><span><CheckCircle2 size={15} />5 {ar ? "أسئلة شخصية" : "personality questions"}</span><span><BarChart3 size={15} />20 {ar ? "تحدياً عملياً" : "practical challenges"}</span><span><Sparkles size={15} />{ar ? "توصيات مبنية على إجاباتك" : "Answer-based matches"}</span></div><button className="button button-primary" onClick={() => { setStarted(true); setQuestionIndex(0) }}>{labels.begin}<ArrowRight size={16} /></button></div></section>}

      {phase === "personality" && started && <section className="panel discovery-question-card" key={`personality-${questionIndex}`}><div className="discovery-card-top"><span className="discovery-phase-tag">{labels.phase1} · {questionSet[lang][questionIndex].group}</span><span>{questionIndex + 1} {labels.of} 5</span></div><h2>{labels.personalTitle}</h2><p className="discovery-question-prompt">{questionSet[lang][questionIndex].title}</p><div className="discovery-answer-options">{questionSet[lang][questionIndex].options.map((option, index) => <button className={`answer-option ${currentPersonalityAnswer === index ? "selected" : ""}`} key={option} onClick={() => void choosePersonality(index)}><span className="answer-radio">{currentPersonalityAnswer === index && <span />}</span><span>{option}</span><ArrowRight size={15} /></button>)}</div><div className="assessment-actions"><button className="button button-quiet" disabled={questionIndex === 0} onClick={() => setQuestionIndex((value) => Math.max(0, value - 1))}><ArrowLeft size={15} />{labels.back}</button><span className="discovery-step-dots">{questionSet[lang].map((_, index) => <i key={index} className={index <= questionIndex ? "active" : ""} />)}</span></div></section>}


      {phase === "practical" && question && <div className="discovery-practical-layout" key={`${track.id}-${trackQuestionIndex}`}>
        <section className="discovery-track-intro"><span className={`discovery-track-icon track-${track.color}`}>{(() => { const Icon = trackIcons[currentTrack]; return <Icon aria-hidden="true" /> })()}</span><div><p className="eyebrow">{labels.phase2} · {currentTrack + 1}/5</p><h2>{track.label[lang]}</h2><p>{track.short[lang]}</p></div></section>
        <div className="discovery-track-index" aria-label={labels.sections}>{DISCOVERY_TRACKS.map((item, index) => { const Icon = trackIcons[index]; const done = Object.keys(practical).filter((key) => key.startsWith(`${item.id}:`)).length === 4; return <span key={item.id} className={`discovery-track-chip ${index === currentTrack ? "current" : ""} ${done ? "done" : ""}`}><Icon aria-hidden="true" />{item.label[lang]}{done && <Check aria-hidden="true" />}</span> })}</div>
        <section className="panel discovery-question-card"><div className="discovery-card-top"><span className="discovery-phase-tag">{track.label[lang]}</span><span>{questionIndex + 1} {labels.of} 20</span></div><h2>{labels.practicalTitle}</h2><p className="discovery-subtitle">{labels.practicalSubtitle}</p><p className="discovery-instructions">{labels.instructions}</p><div className="discovery-track-progress"><span>{trackQuestionIndex + 1} {labels.of} 4 · {question.skill[lang]}</span><div className="discovery-progress-track"><span style={{ width: `${((trackQuestionIndex + 1) / 4) * 100}%` }} /></div></div><p className="discovery-question-prompt">{question.prompt[lang]}</p><div className="discovery-answer-options">{question.options[lang].map((_, displayIndex) => { const originalIndex = (displayIndex + trackQuestionIndex + currentTrack) % question.options[lang].length; const option = question.options[lang][originalIndex]; return <button className={`answer-option ${currentPracticalAnswer === originalIndex ? "selected" : ""}`} key={option} onClick={() => setPracticalAnswer(originalIndex)}><span className="answer-radio">{currentPracticalAnswer === originalIndex && <span />}</span><span>{option}</span></button> })}</div><div className="assessment-actions"><button className="button button-quiet" onClick={() => void movePractical(-1)}><ArrowLeft size={15} />{labels.back}</button><button className="button button-primary" disabled={currentPracticalAnswer === undefined} onClick={() => void movePractical(1)}>{questionIndex === 19 ? (ar ? "مراجعة التقييم" : "Review assessment") : labels.next}<ArrowRight size={15} /></button></div></section>
      </div>}

      {phase === "summary" && <section className="panel discovery-summary"><span className="discovery-summary-icon"><CheckCircle2 aria-hidden="true" /></span><p className="eyebrow">{labels.complete}</p><h2>{labels.completeTitle}</h2><p className="muted">{labels.completeBody}</p><div className="discovery-summary-tracks">{DISCOVERY_TRACKS.map((item, index) => { const Icon = trackIcons[index]; return <span key={item.id}><Icon aria-hidden="true" />{item.label[lang]}<strong>4/4</strong></span> })}</div><p className="discovery-score-note">{ar ? "الاهتمامات والتفضيلات ٤٠٪" : `Personality & interests ${CAREER_SCORE_WEIGHTS.personality * 100}%`} <span>·</span> {ar ? "التقييم العملي ٦٠٪" : `Practical assessment ${CAREER_SCORE_WEIGHTS.practical * 100}%`}</p><button className="button button-primary" onClick={() => setPhase("results")}>{labels.seeResults}<ArrowRight size={16} /></button></section>}

      {phase === "results" && <><div className="discovery-results-heading"><div><p className="eyebrow">{ar ? "منظور متكامل لإجاباتك" : "A COMBINED VIEW OF YOUR ANSWERS"}</p><h2>{labels.resultsTitle}</h2></div><button type="button" className="button button-quiet" onClick={() => { setPhase("personality"); setStarted(false); setQuestionIndex(0); setPersonality([]); setPractical({}); void saveProgress("personality", [], {}) }}>{labels.retake}</button></div><section className="discovery-results-grid">{scores.slice(0, 3).map((score, index) => { const item = DISCOVERY_TRACKS.find((entry) => entry.id === score.role)!; const insight = resultInsights[score.role][lang]; const Icon = trackIcons[DISCOVERY_TRACKS.indexOf(item)]; return <article className={`discovery-result-card ${index === 0 ? "leading" : ""}`} key={score.role}><div className="discovery-result-top"><span className={`discovery-track-icon track-${item.color}`}><Icon aria-hidden="true" /></span><span className="discovery-rank">{String(index + 1).padStart(2, "0")}</span></div><h3>{item.label[lang]}</h3><div className="discovery-compatibility"><strong>{score.compatibility}%</strong><span>{labels.match}</span></div><div className="discovery-result-metrics"><span>{labels.personalityScore}<strong>{score.personality}%</strong></span><span>{labels.practicalScore}<strong>{score.practical}%</strong></span></div><div className="discovery-result-detail"><strong>{labels.why}</strong><p>{insight[0]}</p><strong>{ar ? "نقاط القوة التي أظهرتها" : "Strengths demonstrated"}</strong><p>{item.questions.filter((itemQuestion, questionIndex) => practical[`${item.id}:${questionIndex}`] === itemQuestion.answer).map((itemQuestion) => itemQuestion.skill[lang]).join(" · ") || (ar ? "أكمل التحديات لتظهر نقاط القوة هنا." : "Your completed challenges will reveal strengths here.")}</p><strong>{labels.develop}</strong><p>{insight[1]}</p><strong>{labels.working}</strong><p>{insight[2]}</p></div><button type="button" className="button button-secondary career-cta" disabled={savingCareer !== null} onClick={() => void chooseCareer(score.role)}>{savingCareer === score.role ? (ar ? "جارٍ الحفظ…" : "Saving…") : labels.explore}<ArrowRight size={15} /></button></article> })}</section><section className="discovery-compare"><h3>{labels.compare}</h3><div>{scores.slice(0, 3).map((score) => { const item = DISCOVERY_TRACKS.find((entry) => entry.id === score.role)!; return <div className="discovery-compare-row" key={score.role}><span>{item.label[lang]}</span><div className="discovery-compare-bar"><i style={{ width: `${score.compatibility}%` }} /></div><strong>{score.compatibility}%</strong></div> })}</div></section><p className="career-match-disclaimer">{labels.disclaimer}</p></>}
      {saveError && <p className="form-error" role="status">{saveError}</p>}
      {saved?.authenticated && phase !== "results" && <p className="discovery-save-note">{labels.saveNote}</p>}
    </div>
  )
}
