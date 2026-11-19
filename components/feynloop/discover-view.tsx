"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, CircleHelp, Compass, Rocket, Sparkles, Target } from "lucide-react"
import type { Language } from "./types"

const questionSet = {
  en: [
    { group: "Interests", title: "Which kind of work makes you lose track of time?", options: ["Finding patterns in numbers and information", "Building tools that make life easier", "Understanding how people think and make decisions", "Protecting systems and solving security puzzles"] },
    { group: "Strengths", title: "What do people usually ask you for help with?", options: ["Making sense of confusing information", "Fixing technical problems step by step", "Explaining complex ideas simply", "Spotting details others tend to miss"] },
    { group: "Problem solving", title: "A project has an unexpected issue. What is your first instinct?", options: ["Look for evidence and find the root cause", "Try a small solution and learn from the result", "Map the moving parts and how they connect", "Ask who is affected and what matters most"] },
    { group: "Preferences", title: "Which kind of day feels most satisfying?", options: ["Deep focus time to build something useful", "Exploring data and sharing a clear insight", "Working with a team on a real-world problem", "Learning a new tool and putting it into practice"] },
  ],
  ar: [
    { group: "الاهتمامات", title: "أي نوع من العمل يجعلك تنغمسين في الوقت؟", options: ["اكتشاف الأنماط في الأرقام والمعلومات", "بناء أدوات تجعل الحياة أسهل", "فهم طريقة تفكير الناس واتخاذهم للقرارات", "حماية الأنظمة وحل ألغاز الأمان"] },
    { group: "نقاط القوة", title: "ما الشيء الذي يطلب منك الآخرون المساعدة فيه عادةً؟", options: ["فهم المعلومات المعقدة واستخلاص معناها", "حل المشكلات التقنية خطوة بخطوة", "شرح الأفكار المعقدة ببساطة", "ملاحظة التفاصيل التي قد يغفل عنها الآخرون"] },
    { group: "أسلوب حل المشكلات", title: "ظهرت مشكلة غير متوقعة في مشروع. ما أول ما يخطر ببالك؟", options: ["البحث عن الأدلة ومعرفة السبب الأساسي", "تجربة حل صغير والتعلّم من النتيجة", "رسم مكوّنات المشكلة وكيفية ترابطها", "فهم المتأثرين بالمشكلة وما الأهم لهم"] },
    { group: "التفضيلات", title: "أي يوم يمنحك شعوراً أكبر بالإنجاز؟", options: ["وقت تركيز عميق لبناء شيء مفيد", "استكشاف البيانات ومشاركة استنتاج واضح", "العمل مع فريق على مشكلة واقعية", "تعلّم أداة جديدة وتطبيقها عملياً"] },
  ],
}

const paths = {
  en: [
    { title: "Data Engineer", match: 92, icon: "↗", reason: "Your answers point to a strong interest in patterns, systems, and building practical tools.", skills: ["SQL", "Python", "Data modeling"], curve: "Structured · 6–9 months", reality: "Designs reliable pipelines that move clean data to the teams who need it." },
    { title: "Data Analyst", match: 86, icon: "◌", reason: "You enjoy turning complex information into clear insights others can act on.", skills: ["SQL", "Visualization", "Storytelling"], curve: "Approachable · 4–6 months", reality: "Explores datasets, answers business questions, and communicates findings." },
    { title: "Backend Developer", match: 78, icon: "⌘", reason: "Your systematic problem-solving style fits the logic behind dependable products.", skills: ["JavaScript", "APIs", "Databases"], curve: "Progressive · 6–9 months", reality: "Builds APIs and server-side systems that power everyday applications." },
  ],
  ar: [
    { title: "مهندسة بيانات", match: 92, icon: "↗", reason: "إجاباتك تشير إلى اهتمام قوي بالأنماط والأنظمة وبناء أدوات عملية.", skills: ["SQL", "Python", "نمذجة البيانات"], curve: "منهجي · ٦–٩ أشهر", reality: "تصمم خطوط بيانات موثوقة توصل البيانات النظيفة إلى الفرق التي تحتاجها." },
    { title: "محللة بيانات", match: 86, icon: "◌", reason: "تستمتعين بتحويل المعلومات المعقدة إلى رؤى واضحة قابلة للتطبيق.", skills: ["SQL", "تصور البيانات", "سرد القصص"], curve: "سهل البداية · ٤–٦ أشهر", reality: "تستكشف مجموعات البيانات وتجيب عن أسئلة العمل وتشارك النتائج." },
    { title: "مطورة خلفية", match: 78, icon: "⌘", reason: "أسلوبك المنهجي في حل المشكلات يناسب منطق بناء المنتجات الموثوقة.", skills: ["JavaScript", "واجهات API", "قواعد البيانات"], curve: "تدريجي · ٦–٩ أشهر", reality: "تبني واجهات API وأنظمة الخادم التي تشغل التطبيقات اليومية." },
  ],
}

export function DiscoverView({ lang, onChallenge, onChooseCareer }: { lang: Language; onChallenge: () => void; onChooseCareer: (career: string) => void }) {
  const ar = lang === "ar"
  const questions = questionSet[lang]
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [openPath, setOpenPath] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const resultPaths = paths[lang]

  const chooseAnswer = (index: number) => setAnswers((current) => current.map((answer, i) => i === step ? index : answer).concat(current.length <= step ? [index] : []))
  const nextStep = () => {
    if (step < questions.length - 1) setStep((value) => value + 1)
    else setStarted(false)
  }

  return (
    <div className="view-stack">
      <div className="page-intro"><div><p className="eyebrow">{ar ? "اكتشفي ما يناسبك" : "A LITTLE CURIOSITY GOES A LONG WAY"}</p><h1>{ar ? "رحلة اكتشاف المسار" : "Discover your direction"}</h1><p className="muted">{ar ? "رحلة قصيرة لفهم نقاط قوتك واكتشاف مجالات التقنية الأقرب إليك." : "A thoughtful, short assessment to connect your strengths with a technology career that fits."}</p></div><span className="intro-icon"><Compass size={24} /></span></div>

      {!started && answers.length < questions.length && <section className="panel assessment-intro"><div className="assessment-symbol"><Target size={27} /></div><div className="assessment-body"><span className="demo-tag inline-tag"><Sparkles size={12} />{ar ? "تجربة توضيحية" : "DEMO EXPERIENCE"}</span><h2>{ar ? "أفكارك هي نقطة البداية" : "Start with what makes you, you"}</h2><p className="muted">{ar ? "أجيبي عن ٤ أسئلة حول اهتماماتك وأسلوبك في حل المشكلات. لا توجد إجابات صحيحة أو خاطئة — هدفنا أن نمنحك نقطة انطلاق للتجربة." : "Answer 4 short questions about your interests and how you like to solve problems. There are no right or wrong answers — just a starting point to explore."}</p><div className="assessment-meta"><span><CircleHelp size={15} />{ar ? "٤ أسئلة" : "4 questions"}</span><span><Rocket size={15} />{ar ? "حوالي دقيقتين" : "About 2 minutes"}</span><span><Sparkles size={15} />{ar ? "نتيجة فورية" : "Instant results"}</span></div><button className="button button-primary" onClick={() => { setStarted(true); setStep(Math.min(step, questions.length - 1)) }}>{answers.length ? (ar ? "متابعة التقييم" : "Continue assessment") : (ar ? "ابدئي التقييم" : "Begin assessment")}<ArrowRight size={16} /></button></div></section>}

      {started && <section className="panel assessment-panel"><div className="assessment-top"><div><p className="eyebrow">{ar ? `المرحلة ${step + 1} من ${questions.length}` : `QUESTION ${step + 1} OF ${questions.length}`}</p><h2>{questions[step].group}</h2></div><span className="step-counter">{String(step + 1).padStart(2, "0")} / 04</span></div><div className="step-track"><span style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div><h3 className="question-title">{questions[step].title}</h3><div className="answer-list">{questions[step].options.map((option, index) => <button key={option} className={`answer-option ${answers[step] === index ? "selected" : ""}`} onClick={() => chooseAnswer(index)}><span className="answer-radio">{answers[step] === index && <span />}</span><span>{option}</span><ChevronRight size={16} /></button>)}</div><div className="assessment-actions"><button className="button button-quiet" onClick={() => step === 0 ? setStarted(false) : setStep((value) => value - 1)}><ArrowLeft size={15} />{ar ? "السابق" : "Back"}</button><button className="button button-primary" disabled={answers[step] === undefined} onClick={nextStep}>{step === questions.length - 1 ? (ar ? "عرض النتائج" : "See my results") : (ar ? "السؤال التالي" : "Next question")}<ArrowRight size={15} /></button></div></section>}

      {answers.length === questions.length && !started && <>
        <section className="result-banner"><div className="result-spark"><Sparkles size={23} /></div><div><span className="demo-tag inline-tag">{ar ? "نتائج تجريبية" : "DEMO RESULTS"}</span><h2>{ar ? "لديك عقلية صانعة للمعنى" : "You have a thoughtful builder’s mindset"}</h2><p>{ar ? "هذا التقييم التوضيحي يرشدك للاستكشاف — وليس تشخيصاً أو قراراً مهنياً نهائياً." : "This sample assessment is a conversation starter — not a diagnosis or a final career decision."}</p></div><button className="button button-outline" onClick={() => { setAnswers([]); setStep(0) }}>{ar ? "إعادة التقييم" : "Retake"}</button></section>
        <div className="results-heading"><div><p className="eyebrow">{ar ? "مسارات تستحق التجربة" : "WORTH EXPLORING"}</p><h2>{ar ? "أفضل تطابقاتك" : "Your top matches"}</h2></div><span className="muted small-copy">{ar ? "٣ اقتراحات مبنية على إجاباتك" : "3 paths based on your answers"}</span></div>
        <div className="career-results">{resultPaths.map((path, index) => <article className={`career-card ${selected === path.title ? "career-selected" : ""}`} key={path.title}><div className="career-card-top"><span className={`career-symbol career-symbol-${index}`}>{path.icon}</span><div className="career-match"><strong>{path.match}%</strong><span>{ar ? "تطابق" : "match"}</span></div></div><h3>{path.title}</h3><p className="career-reason">{path.reason}</p><button className="why-toggle" onClick={() => setOpenPath(openPath === path.title ? null : path.title)}>{ar ? "لماذا يناسبك هذا المسار؟" : "Why this path fits"}<ChevronDown size={15} className={openPath === path.title ? "rotate-icon" : ""} /></button>{openPath === path.title && <div className="career-details"><p><strong>{ar ? "ما طبيعة العمل؟" : "Career reality"}</strong>{path.reality}</p><p><strong>{ar ? "منحنى التعلّم" : "Learning curve"}</strong>{path.curve}</p><div className="skill-chip-list">{path.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div></div>}<button className="button button-secondary career-cta" onClick={() => setSelected(path.title)}>{selected === path.title ? <><Check size={16} />{ar ? "تم الاختيار" : "Selected"}</> : <>{ar ? "اختاري هذا المسار" : "Choose this path"}<ChevronRight size={16} /></>}</button></article>)}</div>
        <section className="mini-experience"><div className="mini-icon"><Sparkles size={20} /></div><div><p className="eyebrow">{ar ? "جربي قبل أن تختاري" : "TRY BEFORE YOU CHOOSE"}</p><h3>{ar ? "تحدٍ مصغّر في التفكير بالبيانات" : "A 5-minute data thinking challenge"}</h3><p className="muted">{ar ? "تجربة بسيطة لتتعرفي على طريقة تفكير محللي البيانات ومهندسيها." : "Get a feel for how data analysts and engineers approach a real problem."}</p></div><button className="button button-outline" onClick={onChallenge}>{ar ? "ابدئي التجربة" : "Try the challenge"}<ChevronRight size={16} /></button></section>
        {selected && <div className="selection-banner"><div><strong>{ar ? `اختيار رائع: ${selected}` : `Great choice: ${selected}`}</strong><span>{ar ? "خطتك التعليمية جاهزة للبدء." : "Your personalized learning roadmap is ready."}</span></div><button className="button button-primary" onClick={() => onChooseCareer(selected)}>{ar ? "افتحي خارطة الطريق" : "Open my roadmap"}<ArrowRight size={16} /></button></div>}
      </>}
    </div>
  )
}
