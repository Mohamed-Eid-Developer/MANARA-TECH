"use client"

import { useState } from "react"
import useSWR from "swr"
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, CircleHelp, Compass, Rocket, Sparkles, Target } from "lucide-react"
import type { Language } from "./types"

export const questionSet = {
  en: [
    { group: "Interests", title: "Which kind of work makes you lose track of time?", options: ["Finding patterns in numbers and information", "Building tools that make life easier", "Understanding how people think and make decisions", "Protecting systems and solving security puzzles"] },
    { group: "Strengths", title: "What do people usually ask you for help with?", options: ["Making sense of confusing information", "Fixing technical problems step by step", "Explaining complex ideas simply", "Spotting details others tend to miss"] },
    { group: "Problem solving", title: "A project has an unexpected issue. What is your first instinct?", options: ["Look for evidence and find the root cause", "Try a small solution and learn from the result", "Map the moving parts and how they connect", "Ask who is affected and what matters most"] },
    { group: "Preferences", title: "Which kind of day feels most satisfying?", options: ["Deep focus time to build something useful", "Exploring data and sharing a clear insight", "Working with a team on a real-world problem", "Learning a new tool and putting it into practice"] },
    { group: "Existing skills", title: "Which skill have you enjoyed using or would most like to build?", options: ["SQL and working with datasets", "Programming and building applications", "Explaining insights and decisions", "Security, systems, and careful investigation"] },
  ],
  ar: [
    { group: "الاهتمامات", title: "أي نوع من العمل يجعلك تنغمس في العمل حتى تنسى الوقت؟", options: ["اكتشاف الأنماط في الأرقام والمعلومات", "بناء أدوات تجعل الحياة أسهل", "فهم طريقة تفكير الناس واتخاذهم للقرارات", "حماية الأنظمة وحل ألغاز الأمان"] },
    { group: "نقاط القوة", title: "ما الذي يطلب الآخرون مساعدتك فيه عادةً؟", options: ["فهم المعلومات المعقدة واستخلاص معناها", "حل المشكلات التقنية خطوة بخطوة", "شرح الأفكار المعقدة ببساطة", "ملاحظة التفاصيل التي قد يغفل عنها الآخرون"] },
    { group: "أسلوب حل المشكلات", title: "ظهرت مشكلة غير متوقعة في مشروع. ما أول ما يخطر ببالك؟", options: ["البحث عن الأدلة ومعرفة السبب الأساسي", "تجربة حل صغير والتعلّم من النتيجة", "رسم مكوّنات المشكلة وكيفية ترابطها", "فهم المتأثرين بالمشكلة وما الأهم لهم"] },
    { group: "التفضيلات", title: "أي يوم يمنحك شعوراً أكبر بالإنجاز؟", options: ["وقت تركيز عميق لبناء شيء مفيد", "استكشاف البيانات ومشاركة استنتاج واضح", "العمل مع فريق على مشكلة واقعية", "تعلّم أداة جديدة وتطبيقها عملياً"] },
    { group: "المهارات الحالية", title: "أي مهارة استمتعت باستخدامها أو ترغب أكثر في تطويرها؟", options: ["SQL والعمل مع مجموعات البيانات", "البرمجة وبناء التطبيقات", "شرح الرؤى والقرارات", "الأمن والأنظمة والتحقق الدقيق"] },
  ],
}

const paths = {
  en: [
    { role: "Data Engineer", title: "Data Engineer", match: 92, icon: "↗", reason: "Your answers point to a strong interest in patterns, systems, and building practical tools.", skills: ["SQL", "Python", "Data modeling"], curve: "Structured · 6–9 months", reality: "Designs reliable pipelines that move clean data to the teams who need it." },
    { role: "Data Analyst", title: "Data Analyst", match: 86, icon: "◌", reason: "You enjoy turning complex information into clear insights others can act on.", skills: ["SQL", "Visualization", "Storytelling"], curve: "Approachable · 4–6 months", reality: "Explores datasets, answers business questions, and communicates findings." },
    { role: "Backend Developer", title: "Backend Developer", match: 78, icon: "⌘", reason: "Your systematic problem-solving style fits the logic behind dependable products.", skills: ["JavaScript", "APIs", "Databases"], curve: "Progressive · 6–9 months", reality: "Builds APIs and server-side systems that power everyday applications." },
  ],
  ar: [
    { role: "Data Engineer", title: "مهندس بيانات", match: 92, icon: "↗", reason: "إجاباتك تشير إلى اهتمام قوي بالأنماط والأنظمة وبناء أدوات عملية.", skills: ["SQL", "Python", "نمذجة البيانات"], curve: "منهجي · ٦–٩ أشهر", reality: "تصمم خطوط بيانات موثوقة توصل البيانات النظيفة إلى الفرق التي تحتاجها." },
    { role: "Data Analyst", title: "محلل بيانات", match: 86, icon: "◌", reason: "تستمتع بتحويل المعلومات المعقدة إلى رؤى واضحة قابلة للتطبيق.", skills: ["SQL", "تصور البيانات", "سرد القصص"], curve: "سهل البداية · ٤–٦ أشهر", reality: "تستكشف مجموعات البيانات وتجيب عن أسئلة العمل وتشارك النتائج." },
    { role: "Backend Developer", title: "مطور خلفية", match: 78, icon: "⌘", reason: "أسلوبك المنهجي في حل المشكلات يناسب منطق بناء المنتجات الموثوقة.", skills: ["JavaScript", "واجهات API", "قواعد البيانات"], curve: "تدريجي · ٦–٩ أشهر", reality: "تبني واجهات API وأنظمة الخادم التي تشغل التطبيقات اليومية." },
  ],
} as const

const roleWeights: Record<string, number[][]> = {
  "Data Engineer": [[3, 1, 0, 1], [1, 2, 1, 1], [2, 1, 2, 0], [2, 0, 1, 2], [3, 0, 1, 0]],
  "Data Analyst": [[2, 0, 2, 0], [2, 0, 2, 1], [2, 1, 1, 0], [1, 2, 1, 0], [2, 0, 2, 0]],
  "Backend Developer": [[0, 3, 0, 1], [0, 2, 1, 1], [1, 2, 1, 0], [2, 0, 1, 1], [0, 3, 0, 0]],
}

const challengeCopy = {
  en: {
    "Data Engineer": { prompt: "A daily job loads the same 2 million rows again, even when nothing changed. What would you improve first?", options: ["Load only new or changed rows", "Add more charts", "Rename the output table", "Run the job more often"], answer: 0, feedback: "Incremental loading avoids unnecessary work while keeping the dataset current." },
    "Data Analyst": { prompt: "A report shows sales rose 20%. What should you check before calling it a real improvement?", options: ["Compare the same period and check for data changes", "Change the chart colors", "Share it immediately", "Remove the previous period"], answer: 0, feedback: "A like-for-like comparison and a quick data-quality check make the insight more trustworthy." },
    "Backend Developer": { prompt: "An API endpoint is slow only when it returns many records. What is a useful first improvement?", options: ["Add pagination and a result limit", "Increase the response JSON size", "Retry every request", "Return duplicate records"], answer: 0, feedback: "Pagination bounds response work and lets clients request only the records they need." },
  },
  ar: {
    "Data Engineer": { prompt: "تعيد مهمة يومية تحميل مليوني صف حتى عندما لا تتغير البيانات. ما أول تحسين مناسب؟", options: ["تحميل الصفوف الجديدة أو المتغيرة فقط", "إضافة مزيد من الرسوم", "إعادة تسمية الجدول", "تشغيل المهمة مرات أكثر"], answer: 0, feedback: "يقلل التحميل التدريجي العمل غير الضروري مع إبقاء البيانات محدثة." },
    "Data Analyst": { prompt: "يُظهر تقرير ارتفاع المبيعات ٢٠٪. ما الذي ينبغي التحقق منه قبل اعتباره تحسناً حقيقياً؟", options: ["مقارنة الفترة نفسها والتحقق من تغيّر البيانات", "تغيير ألوان الرسم", "مشاركة التقرير فوراً", "حذف الفترة السابقة"], answer: 0, feedback: "تجعل المقارنة المتكافئة والتحقق السريع من جودة البيانات الاستنتاج أكثر موثوقية." },
    "Backend Developer": { prompt: "تكون استجابة واجهة API بطيئة فقط عند إرجاع سجلات كثيرة. ما أول تحسين عملي؟", options: ["إضافة تقسيم إلى صفحات وحد أقصى للنتائج", "زيادة حجم JSON", "إعادة كل طلب تلقائياً", "إرجاع سجلات مكررة"], answer: 0, feedback: "يحدّ تقسيم الصفحات من حجم العمل، ويتيح للعميل طلب ما يحتاج إليه فقط." },
  },
} as const

type CareerHistory = { authenticated: boolean; active: { role: string } | null; history: { id: string; role: string; selectedAt: string; endedAt: string | null }[] }
const fetchCareerHistory = async (url: string): Promise<CareerHistory> => {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error("Career history unavailable")
  return response.json()
}

export function DiscoverView({ lang, onChooseCareer }: { lang: Language; onChooseCareer: (career: string) => Promise<void> }) {
  const ar = lang === "ar"
  const questions = questionSet[lang]
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [openPath, setOpenPath] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [challengeRole, setChallengeRole] = useState<keyof typeof challengeCopy.en | null>(null)
  const [challengeAnswer, setChallengeAnswer] = useState<number | null>(null)
  const [challengeChecked, setChallengeChecked] = useState(false)
  const [savingCareer, setSavingCareer] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [confirmSwitch, setConfirmSwitch] = useState(false)
  const { data: careerHistory } = useSWR<CareerHistory>("/api/career-journeys", fetchCareerHistory)
  const currentCareer = careerHistory?.active?.role ?? null
  const selectedCareer = selected ?? currentCareer
  const resultPaths = paths[lang].map((path) => {
    const weights = roleWeights[path.role]
    const score = weights.reduce((total, options, questionIndex) => total + (answers[questionIndex] === undefined ? 0 : options[answers[questionIndex]]), 0)
    const strongestSignal = weights.reduce((best, options, questionIndex) => {
      const answerIndex = answers[questionIndex]
      const value = answerIndex === undefined ? -1 : options[answerIndex]
      return value > best.value ? { questionIndex, value } : best
    }, { questionIndex: -1, value: -1 })
    const rationale = strongestSignal.questionIndex >= 0
      ? `${questions[strongestSignal.questionIndex].group}: ${questions[strongestSignal.questionIndex].options[answers[strongestSignal.questionIndex]]}`
      : ""
    return {
      ...path,
      match: Math.min(98, 62 + Math.round((score / 15) * 36)),
      reason: rationale
        ? ar ? `تتوافق إجاباتك حول ${rationale} مع طبيعة هذا المسار.` : `Your answers around ${rationale} align with this path’s day-to-day work.`
        : path.reason,
    }
  }).sort((first, second) => second.match - first.match)
  const activeChallenge = challengeRole ? challengeCopy[lang][challengeRole] : null
  const careerLabel = (role: string) => paths[lang].find((path) => path.role === role)?.title ?? role

  const chooseAnswer = (index: number) => setAnswers((current) => current.map((answer, i) => i === step ? index : answer).concat(current.length <= step ? [index] : []))
  const nextStep = () => {
    if (step < questions.length - 1) setStep((value) => value + 1)
    else setStarted(false)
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
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : (ar ? "تعذر حفظ المسار. حاول مرة أخرى." : "We couldn’t save your career path. Please try again."))
      setConfirmSwitch(false)
    } finally {
      setSavingCareer(false)
    }
  }

  return (
    <div className="view-stack">
      <div className="page-intro"><div><p className="eyebrow">{ar ? "اكتشف ما يناسبك" : "A LITTLE CURIOSITY GOES A LONG WAY"}</p><h1>{ar ? "رحلة اكتشاف مسارك" : "Discover your direction"}</h1><p className="muted">{ar ? "رحلة قصيرة لفهم نقاط قوتك واكتشاف مجالات التقنية الأقرب إليك." : "A thoughtful, short assessment to connect your strengths with a technology career that fits."}</p></div><span className="intro-icon"><Compass size={24} /></span></div>

      {!started && answers.length < questions.length && <section className="panel assessment-intro"><div className="assessment-symbol"><Target size={27} /></div><div className="assessment-body"><span className="demo-tag inline-tag"><Sparkles size={12} />{ar ? "تجربة توضيحية" : "DEMO EXPERIENCE"}</span><h2>{ar ? "أفكارك هي نقطة البداية" : "Start with what makes you, you"}</h2><p className="muted">{ar ? "أجب عن ٥ أسئلة حول اهتماماتك ونقاط قوتك وتفضيلاتك ومهاراتك الحالية. لا توجد إجابات صحيحة أو خاطئة؛ ستساعدك النتيجة على اختيار ما يستحق الاستكشاف." : "Answer 5 short questions about your interests, strengths, preferences, and existing skills. There are no right or wrong answers; your results are a starting point for exploration."}</p><div className="assessment-meta"><span><CircleHelp size={15} />{ar ? "٥ أسئلة" : "5 questions"}</span><span><Rocket size={15} />{ar ? "حوالي دقيقتين" : "About 2 minutes"}</span><span><Sparkles size={15} />{ar ? "نتيجة فورية" : "Instant results"}</span></div><button className="button button-primary" onClick={() => { setStarted(true); setStep(Math.min(step, questions.length - 1)) }}>{answers.length ? (ar ? "متابعة التقييم" : "Continue assessment") : (ar ? "ابدأ التقييم" : "Begin assessment")}<ArrowRight size={16} /></button></div></section>}

      {started && <section className="panel assessment-panel"><div className="assessment-top"><div><p className="eyebrow">{ar ? `المرحلة ${step + 1} من ${questions.length}` : `QUESTION ${step + 1} OF ${questions.length}`}</p><h2>{questions[step].group}</h2></div><span className="step-counter">{String(step + 1).padStart(2, "0")} / {String(questions.length).padStart(2, "0")}</span></div><div className="step-track"><span style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div><h3 className="question-title">{questions[step].title}</h3><div className="answer-list">{questions[step].options.map((option, index) => <button key={option} className={`answer-option ${answers[step] === index ? "selected" : ""}`} onClick={() => chooseAnswer(index)}><span className="answer-radio">{answers[step] === index && <span />}</span><span>{option}</span><ChevronRight size={16} /></button>)}</div><div className="assessment-actions"><button className="button button-quiet" onClick={() => step === 0 ? setStarted(false) : setStep((value) => value - 1)}><ArrowLeft size={15} />{ar ? "السابق" : "Back"}</button><button className="button button-primary" disabled={answers[step] === undefined} onClick={nextStep}>{step === questions.length - 1 ? (ar ? "عرض النتائج" : "See my results") : (ar ? "السؤال التالي" : "Next question")}<ArrowRight size={15} /></button></div></section>}

      {answers.length === questions.length && !started && <>
        <section className="result-banner"><div className="result-spark"><Sparkles size={23} /></div><div><span className="demo-tag inline-tag">{ar ? "نتائج تجريبية" : "DEMO RESULTS"}</span><h2>{ar ? `المسار الأقرب إلى إجاباتك: ${resultPaths[0].title}` : `Your clearest starting point: ${resultPaths[0].title}`}</h2><p>{ar ? "هذا التقييم التوضيحي يرشدك للاستكشاف — وليس تشخيصاً أو قراراً مهنياً نهائياً." : "This sample assessment is a conversation starter — not a diagnosis or a final career decision."}</p></div><button className="button button-outline" onClick={() => { setAnswers([]); setStep(0) }}>{ar ? "إعادة التقييم" : "Retake"}</button></section>
        <div className="results-heading"><div><p className="eyebrow">{ar ? "مسارات تستحق التجربة" : "WORTH EXPLORING"}</p><h2>{ar ? "أفضل تطابقاتك" : "Your top matches"}</h2></div><span className="muted small-copy">{ar ? "٣ اقتراحات مبنية على إجاباتك" : "3 paths based on your answers"}</span></div>
        <div className="career-results">{resultPaths.map((path, index) => <article className={`career-card ${selectedCareer === path.role ? "career-selected" : ""}`} key={path.role}><div className="career-card-top"><span className={`career-symbol career-symbol-${index}`}>{path.icon}</span><div className="career-match"><strong>{path.match}%</strong><span>{ar ? "تطابق إرشادي" : "fit indicator"}</span></div></div><h3>{path.title}</h3><p className="career-reason">{path.reason}</p><button className="why-toggle" aria-expanded={openPath === path.title} onClick={() => setOpenPath(openPath === path.title ? null : path.title)}>{ar ? "لماذا يناسبك هذا المسار؟" : "Why this path fits"}<ChevronDown size={15} className={openPath === path.title ? "rotate-icon" : ""} /></button>{openPath === path.title && <div className="career-details"><p><strong>{ar ? "ما طبيعة العمل؟" : "Career reality"}</strong>{path.reality}</p><p><strong>{ar ? "منحنى التعلّم" : "Learning curve"}</strong>{path.curve}</p><div className="skill-chip-list">{path.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div></div>}<button className="button button-outline career-try-button" onClick={() => { setChallengeRole(path.role); setChallengeAnswer(null); setChallengeChecked(false) }}>{ar ? "جرّب تجربة مصغّرة" : "Try a mini-experience"}<ChevronRight size={16} /></button><button className="button button-secondary career-cta" onClick={() => { setSelected(path.role); setConfirmSwitch(false); setSaveError("") }}>{selectedCareer === path.role ? <><Check size={16} />{ar ? "المسار المحدد" : "Selected path"}</> : <>{ar ? "اختر هذا المسار" : "Choose this path"}<ChevronRight size={16} /></>}</button></article>)}</div>
        <p className="career-match-disclaimer">{ar ? "مؤشرات الملاءمة تقديرية ومبنية على إجاباتك فقط؛ وليست اختباراً نفسياً أو ضماناً مهنياً." : "Fit indicators are directional, based only on your answers—not a psychological test or career guarantee."}</p>
        {challengeRole && activeChallenge && <section className="mini-experience career-mini-challenge" aria-labelledby="mini-challenge-title"><div className="mini-icon"><Sparkles size={20} /></div><div className="career-mini-content"><p className="eyebrow">{ar ? "تجربة مهنية قصيرة" : "CAREER PREVIEW CHALLENGE"}</p><h3 id="mini-challenge-title">{careerLabel(challengeRole)}</h3><p className="career-mini-prompt">{activeChallenge.prompt}</p><div className="career-mini-options" role="group" aria-label={ar ? "اختر إجابة" : "Choose an answer"}>{activeChallenge.options.map((option, index) => <button type="button" key={option} className={`career-mini-option ${challengeAnswer === index ? "selected" : ""} ${challengeChecked && index === activeChallenge.answer ? "answer-correct" : ""} ${challengeChecked && challengeAnswer === index && index !== activeChallenge.answer ? "answer-wrong" : ""}`} onClick={() => { if (!challengeChecked) setChallengeAnswer(index) }}><span className="answer-radio">{challengeAnswer === index && <span />}</span>{option}</button>)}</div>{challengeChecked && <p className={`career-mini-feedback ${challengeAnswer === activeChallenge.answer ? "feedback-correct" : "feedback-wrong"}`} role="status">{challengeAnswer === activeChallenge.answer ? activeChallenge.feedback : ar ? "ليست الإجابة الأنسب. راجع خياراتك وحاول مجدداً." : "Not the strongest choice. Review the options and try again."}</p>}<div className="career-mini-actions"><button type="button" className="button button-quiet" onClick={() => setChallengeRole(null)}>{ar ? "إغلاق" : "Close"}</button>{challengeChecked && challengeAnswer !== activeChallenge.answer ? <button type="button" className="button button-outline" onClick={() => { setChallengeAnswer(null); setChallengeChecked(false) }}>{ar ? "حاول مجدداً" : "Try again"}</button> : <button type="button" className="button button-primary" disabled={challengeAnswer === null || challengeChecked} onClick={() => setChallengeChecked(true)}>{ar ? "تحقق من الإجابة" : "Check answer"}<ArrowRight size={16} /></button>}</div></div></section>}
        {selectedCareer && <div className="selection-banner"><div><strong>{currentCareer && currentCareer !== selectedCareer ? (ar ? `المسار الحالي: ${careerLabel(currentCareer)}` : `Current path: ${careerLabel(currentCareer)}`) : (ar ? `اختيار رائع: ${careerLabel(selectedCareer)}` : `Great choice: ${careerLabel(selectedCareer)}`)}</strong><span>{currentCareer && currentCareer !== selectedCareer ? (ar ? "سيتم أرشفة رحلتك الحالية مع الاحتفاظ بسجلّها قبل بدء المسار الجديد." : "Your current journey will be archived and kept in your history before the new path starts.") : (ar ? "سيتم حفظ اختيارك في حسابك قبل فتح خارطة الطريق." : "Your choice will be saved to your account before the roadmap opens.")}</span></div><button className="button button-primary" disabled={savingCareer} onClick={() => void saveSelectedCareer()}>{savingCareer ? (ar ? "جارٍ الحفظ…" : "Saving…") : confirmSwitch ? (ar ? "تأكيد تغيير المسار" : "Confirm career switch") : currentCareer && currentCareer !== selectedCareer ? (ar ? "مراجعة تغيير المسار" : "Review career switch") : (ar ? "افتح خارطة الطريق" : "Open my roadmap")}<ArrowRight size={16} /></button></div>}
        {confirmSwitch && <div className="career-switch-confirm" role="status"><span>{ar ? "سيبقى سجل المسار السابق محفوظاً ويمكنك الرجوع إليه لاحقاً." : "Your previous career journey stays in your history and can be revisited later."}</span><button type="button" className="button button-quiet" onClick={() => { setSelected(currentCareer); setConfirmSwitch(false) }}>{ar ? "إلغاء" : "Cancel"}</button></div>}
        {saveError && <p className="form-error" role="alert">{saveError}</p>}
        {careerHistory?.authenticated && careerHistory.history.length > 0 && <section className="career-history-panel" aria-labelledby="career-history-title"><div><p className="eyebrow">{ar ? "تاريخ المسارات" : "CAREER HISTORY"}</p><h3 id="career-history-title">{ar ? "رحلاتك المهنية المحفوظة" : "Your saved career journeys"}</h3></div><ul>{careerHistory.history.slice(0, 4).map((journey) => <li key={journey.id}><span>{journey.role}</span><small>{journey.endedAt ? (ar ? "مؤرشف" : "Archived") : (ar ? "المسار الحالي" : "Current path")} · {new Intl.DateTimeFormat(ar ? "ar" : "en", { dateStyle: "medium" }).format(new Date(journey.selectedAt))}</small></li>)}</ul></section>}
      </>}
    </div>
  )
}
