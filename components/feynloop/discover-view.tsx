"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import useSWR from "swr"
import {
  ArrowLeft, ArrowRight, BarChart3, BrainCircuit, Check, CheckCircle2,
  ChevronRight, CircleHelp, Compass, Database, LockKeyhole, Rocket, Shield,
  Sparkles, Target, Workflow, X,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { Language } from "./types"
import { CAREER_ROLES, type CareerRole } from "@/lib/learning/resources"

const questionSet = {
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
} as const

const trackDetails: Record<CareerRole, {
  icon: LucideIcon
  skills: string[]
  description: Record<Language, string>
  work: Record<Language, string>
  reason: Record<Language, string>
  next: Record<Language, string>
  challenge: {
    context: Record<Language, string>
    task: Record<Language, [string, string]>
    options: Record<Language, [string[], string[]]>
    correct: [number, number]
    why: Record<Language, [string, string]>
    ability: Record<Language, string>
  }
}> = {
  "Data Engineer": {
    icon: Workflow, skills: ["SQL", "Python", "Data modeling"],
    description: { en: "Builds dependable systems that move and prepare information for others.", ar: "يبني أنظمة موثوقة لنقل المعلومات وتجهيزها للآخرين." },
    work: { en: "Design data pipelines, keep information reliable, and make it ready to use.", ar: "تصميم تدفقات البيانات والحفاظ على موثوقيتها وتجهيزها للاستخدام." },
    reason: { en: "Your answers suggest curiosity about patterns, connected systems, and building useful tools.", ar: "تشير إجاباتك إلى فضول تجاه الأنماط والأنظمة المترابطة وبناء أدوات مفيدة." },
    next: { en: "Try a small data-cleaning project, then explore SQL and Python fundamentals.", ar: "جرّب مشروعاً صغيراً لتنظيف البيانات، ثم استكشف أساسيات SQL وPython." },
    challenge: { context: { en: "A daily delivery report has started showing duplicate orders after a retry. You have a small table with an order ID, date, and amount.", ar: "بدأ تقرير يومي يعرض طلبات مكررة بعد إعادة المحاولة. لديك جدول صغير يضم رقم الطلب وتاريخه وقيمته." }, task: { en: ["What would you check first?", "Which follow-up would make the fix safer?"], ar: ["ما أول ما ستتحقق منه؟", "أي خطوة لاحقة تجعل الإصلاح أكثر أماناً؟"] }, options: { en: [["Check whether the order ID is unique and how retries write rows", "Add more columns to the report", "Sort the rows by amount", "Run the job more often"], ["Test a repeated run and confirm each order appears once", "Delete the whole table after every run", "Hide duplicate rows only in the report", "Assume the next run will fix it"]], ar: [["التحقق من تفرّد رقم الطلب وكيف تكتب إعادة المحاولة الصفوف", "إضافة أعمدة أكثر إلى التقرير", "ترتيب الصفوف حسب القيمة", "تشغيل المهمة مرات أكثر"], ["اختبار التشغيل المتكرر والتأكد من ظهور كل طلب مرة واحدة", "حذف الجدول كله بعد كل تشغيل", "إخفاء التكرار في التقرير فقط", "افتراض أن التشغيل التالي سيصلح الأمر"]] }, correct: [0, 0], why: { en: ["A stable order ID and retry behavior help trace where duplicates enter the pipeline.", "Re-running the task is a useful reliability check: the output should stay consistent."], ar: ["يساعد رقم الطلب الثابت وفهم إعادة المحاولة على تحديد مصدر التكرار.", "إعادة تشغيل المهمة اختبار مفيد للموثوقية؛ ينبغي أن تبقى النتيجة متسقة."] }, ability: { en: "Systems thinking and careful validation", ar: "التفكير المنظومي والتحقق الدقيق" } },
  },
  "Data Analyst": {
    icon: BarChart3, skills: ["SQL", "Data interpretation", "Visualization"],
    description: { en: "Finds useful patterns in information and explains what they mean.", ar: "يكتشف الأنماط المفيدة في المعلومات ويشرح معناها." },
    work: { en: "Compare evidence, answer questions with data, and share clear findings.", ar: "مقارنة الأدلة والإجابة عن الأسئلة بالبيانات ومشاركة نتائج واضحة." },
    reason: { en: "Your answers point to an interest in evidence, patterns, and making information clear.", ar: "تشير إجاباتك إلى اهتمام بالأدلة والأنماط وتوضيح المعلومات." },
    next: { en: "Practice comparing a few simple measures and explaining one finding in plain language.", ar: "تدرّب على مقارنة مؤشرات بسيطة وشرح نتيجة واحدة بلغة واضحة." },
    challenge: { context: { en: "A small shop recorded visits and purchases over two weeks. Week 1: 100 visits, 10 purchases. Week 2: 160 visits, 12 purchases.", ar: "سجّل متجر صغير الزيارات والمشتريات لأسبوعين. الأسبوع الأول: ١٠٠ زيارة و١٠ مشتريات. الأسبوع الثاني: ١٦٠ زيارة و١٢ عملية شراء." }, task: { en: ["What is the most careful first takeaway?", "What would you check before recommending a change?"], ar: ["ما الاستنتاج الأول الأكثر دقة؟", "ما الذي ستتحقق منه قبل اقتراح تغيير؟"] }, options: { en: [["Purchases rose, but the purchase rate fell from 10% to 7.5%", "The shop definitely became more successful", "Visits fell in week 2", "The numbers prove why people purchased"], ["Check whether both weeks count visits and purchases the same way", "Ignore the visit counts", "Compare different length periods", "Remove week 1 from the report"]], ar: [["زادت المشتريات، لكن معدل الشراء انخفض من ١٠٪ إلى ٧٫٥٪", "أصبح المتجر أنجح بالتأكيد", "انخفضت الزيارات في الأسبوع الثاني", "تثبت الأرقام سبب الشراء"] , ["التحقق من احتساب الزيارات والمشتريات بالطريقة نفسها في الأسبوعين", "تجاهل عدد الزيارات", "مقارنة فترات مختلفة الطول", "حذف الأسبوع الأول من التقرير"]] }, correct: [0, 0], why: { en: ["Counts increased, but comparing purchases to visits reveals the rate moved in the other direction.", "A fair comparison depends on consistent definitions and collection across both weeks."], ar: ["ارتفع العدد، لكن مقارنة المشتريات بالزيارات تكشف أن المعدل تحرك بالعكس.", "تعتمد المقارنة العادلة على اتساق التعريفات وطريقة الجمع في الأسبوعين."] }, ability: { en: "Interpreting evidence and checking assumptions", ar: "تفسير الأدلة والتحقق من الافتراضات" } },
  },
  "Backend Developer": {
    icon: Database, skills: ["APIs", "Databases", "Problem solving"],
    description: { en: "Creates the behind-the-scenes services that make apps work reliably.", ar: "ينشئ الخدمات الخلفية التي تجعل التطبيقات تعمل بموثوقية." },
    work: { en: "Build and improve APIs, data storage, and the logic behind digital products.", ar: "بناء وتحسين واجهات API وتخزين البيانات ومنطق المنتجات الرقمية." },
    reason: { en: "Your responses suggest you enjoy structured problem solving and understanding how systems connect.", ar: "تشير إجاباتك إلى استمتاعك بحل المشكلات المنهجي وفهم ترابط الأنظمة." },
    next: { en: "Explore how a simple request travels through an app, then build a tiny API endpoint.", ar: "استكشف انتقال طلب بسيط عبر التطبيق، ثم أنشئ نقطة API صغيرة." },
    challenge: { context: { en: "A reading-list app becomes slow when someone opens a shelf with hundreds of books. The app only needs to show a few at a time.", ar: "أصبح تطبيق قائمة القراءة بطيئاً عند فتح رف يضم مئات الكتب، مع أن التطبيق يحتاج إلى عرض عدد قليل في كل مرة." }, task: { en: ["What is a helpful first improvement?", "What should the app do when a page has no more books?"], ar: ["ما التحسين الأول المفيد؟", "ماذا ينبغي أن يفعل التطبيق عند عدم وجود كتب أخرى في الصفحة؟"] }, options: { en: [["Return a manageable page of books at a time", "Send every book with every request", "Repeat the same books to fill the screen", "Remove book titles"], ["Clearly show that there are no more results", "Keep loading the same page forever", "Delete the reading list", "Show a success message for an error"]], ar: [["إرجاع عدد مناسب من الكتب في كل مرة", "إرسال كل الكتب مع كل طلب", "تكرار الكتب نفسها لملء الشاشة", "حذف عناوين الكتب"] , ["توضيح عدم وجود نتائج أخرى", "تحميل الصفحة نفسها إلى الأبد", "حذف قائمة القراءة", "عرض رسالة نجاح عند الخطأ"]] }, correct: [0, 0], why: { en: ["A small page keeps each response manageable and gives the app a clear way to request more.", "A clear end state helps the person using the app understand what happened."], ar: ["تجعل الصفحة الصغيرة كل استجابة أسهل، وتتيح للتطبيق طلب المزيد بوضوح.", "تساعد حالة النهاية الواضحة مستخدم التطبيق على فهم ما حدث."] }, ability: { en: "Breaking a system problem into practical steps", ar: "تقسيم مشكلة النظام إلى خطوات عملية" } },
  },
  "AI / ML Engineer": {
    icon: BrainCircuit, skills: ["Python", "Experiment design", "Model evaluation"],
    description: { en: "Builds and evaluates systems that learn patterns from examples.", ar: "يبني ويقيّم أنظمة تتعلم الأنماط من الأمثلة." },
    work: { en: "Prepare examples, compare model results, and check where predictions help or fail.", ar: "تجهيز الأمثلة ومقارنة نتائج النماذج والتحقق من نجاح التوقعات أو إخفاقها." },
    reason: { en: "Your answers suggest interest in experimentation, patterns, and learning how things behave.", ar: "تشير إجاباتك إلى اهتمام بالتجربة والأنماط وفهم سلوك الأشياء." },
    next: { en: "Try comparing a simple prediction with a baseline and inspect the mistakes.", ar: "جرّب مقارنة توقع بسيط بخط أساس وافحص الأخطاء." },
    challenge: { context: { en: "A study helper predicts whether learners will finish a lesson. It looks accurate overall, but misses most learners who need extra support.", ar: "يتوقع مساعد تعليمي ما إذا كان المتعلمون سينهون الدرس. يبدو دقيقاً إجمالاً، لكنه لا يكتشف معظم من يحتاجون إلى دعم إضافي." }, task: { en: ["What would you investigate first?", "What is a fair next check before using the prediction?"], ar: ["ما أول ما ستفحصه؟", "ما التحقق العادل التالي قبل استخدام التوقع؟"] }, options: { en: [["Look separately at results for learners needing support", "Report only the overall accuracy", "Add more colors to the chart", "Assume the prediction works for everyone"], ["Compare with a simple baseline and check more examples", "Use the prediction to remove lessons", "Hide the missed cases", "Stop checking results after launch"]], ar: [["فحص النتائج بشكل منفصل للمتعلمين الذين يحتاجون إلى دعم", "عرض الدقة الإجمالية فقط", "إضافة ألوان أكثر إلى الرسم", "افتراض نجاح التوقع للجميع"] , ["المقارنة بخط أساس بسيط وفحص أمثلة أكثر", "استخدام التوقع لحذف الدروس", "إخفاء الحالات التي لم يكتشفها", "إيقاف فحص النتائج بعد الإطلاق"]] }, correct: [0, 0], why: { en: ["Overall performance can hide a group that the model is not serving well.", "A baseline and more examples help show whether the model adds useful, dependable value."], ar: ["قد يخفي الأداء الإجمالي مجموعة لا يخدمها النموذج جيداً.", "يساعد خط الأساس والأمثلة الإضافية على معرفة ما إذا كان النموذج يضيف قيمة موثوقة." ] }, ability: { en: "Curiosity, experimentation, and responsible evaluation", ar: "الفضول والتجربة والتقييم المسؤول" } },
  },
  "Cybersecurity Analyst": {
    icon: Shield, skills: ["Investigation", "Risk awareness", "Clear communication"],
    description: { en: "Helps protect people and systems by carefully investigating unusual activity.", ar: "يساعد على حماية الأشخاص والأنظمة عبر التحقيق الدقيق في الأنشطة غير المعتادة." },
    work: { en: "Review alerts, preserve useful evidence, and help teams reduce risk safely.", ar: "مراجعة التنبيهات وحفظ الأدلة المفيدة ومساعدة الفرق على الحد من المخاطر بأمان." },
    reason: { en: "Your answers suggest care with details, evidence, and protecting systems.", ar: "تشير إجاباتك إلى اهتمام بالتفاصيل والأدلة وحماية الأنظمة." },
    next: { en: "Explore defensive security basics and practice describing a clear incident timeline.", ar: "استكشف أساسيات الأمن الدفاعي وتدرّب على وصف تسلسل زمني واضح لحادثة." },
    challenge: { context: { en: "A team receives an alert that a staff account signed in at an unusual time. No other evidence is available yet.", ar: "تلقى فريق تنبيهاً بأن حساب موظف سجّل الدخول في وقت غير معتاد، ولا تتوفر أدلة أخرى بعد." }, task: { en: ["What is the safest first step?", "What would help decide whether the alert is serious?"], ar: ["ما الخطوة الأولى الأكثر أماناً؟", "ما الذي يساعد على تحديد جدية التنبيه؟"] }, options: { en: [["Preserve the alert details and check related sign-in records", "Publicly share the account details", "Delete the account immediately", "Assume the alert is harmless"], ["Compare timing, device, and nearby activity with the person’s usual pattern", "Close the alert without a note", "Reset every staff password immediately", "Ignore the time of the event"]], ar: [["حفظ تفاصيل التنبيه وفحص سجلات الدخول المرتبطة", "مشاركة تفاصيل الحساب علناً", "حذف الحساب فوراً", "افتراض أن التنبيه غير مهم"] , ["مقارنة الوقت والجهاز والأنشطة القريبة بالنمط المعتاد للشخص", "إغلاق التنبيه دون ملاحظة", "إعادة تعيين كلمات مرور الجميع فوراً", "تجاهل وقت الحدث"]] }, correct: [0, 0], why: { en: ["Preserving details and checking related records supports careful investigation without disrupting access prematurely.", "Context helps distinguish unusual-but-valid activity from something that needs a proportionate response."], ar: ["يدعم حفظ التفاصيل وفحص السجلات تحقيقاً دقيقاً دون تعطيل الوصول قبل الأوان.", "يساعد السياق على التمييز بين نشاط غير معتاد لكنه صحيح وما يحتاج إلى استجابة متناسبة."] }, ability: { en: "Careful investigation and proportionate decisions", ar: "التحقيق الدقيق واتخاذ قرارات متناسبة" } },
  },
}

const roleWeights: Record<CareerRole, number[][]> = {
  "Data Engineer": [[3, 1, 0, 1], [1, 2, 1, 1], [2, 1, 2, 0], [2, 0, 1, 2], [3, 0, 1, 0]],
  "Data Analyst": [[2, 0, 2, 0], [2, 0, 2, 1], [2, 1, 1, 0], [1, 2, 1, 0], [2, 0, 2, 0]],
  "Backend Developer": [[0, 3, 0, 1], [0, 2, 1, 1], [1, 2, 1, 0], [2, 0, 1, 1], [0, 3, 0, 0]],
  "AI / ML Engineer": [[3, 0, 0, 1], [2, 1, 0, 1], [3, 1, 2, 0], [1, 0, 2, 1], [2, 0, 1, 0]],
  "Cybersecurity Analyst": [[0, 1, 0, 3], [1, 1, 1, 3], [3, 1, 2, 2], [1, 1, 1, 2], [0, 1, 0, 3]],
}

const MATCH_WEIGHTS = { interest: 0.7, practical: 0.3 }
type ChallengeResult = { answers: [number, number]; enjoyment: number; score: number }
type SavedDiscovery = { answers: number[]; recommended: CareerRole[]; completed: Record<string, ChallengeResult>; skipped: string[]; stage: "interests" | "challenges" | "results" }
const fetchDiscovery = async (url: string): Promise<{ saved: SavedDiscovery | null }> => {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) return { saved: null }
  return response.json()
}
export function DiscoverView({ lang, onChooseCareer }: { lang: Language; onChooseCareer: (career: string) => Promise<void> }) {
  const ar = lang === "ar"
  const questions = questionSet[lang]
  const { data: savedData } = useSWR<{ saved: SavedDiscovery | null }>("/api/career-discovery", fetchDiscovery)
  const restored = useRef(false)
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [recommended, setRecommended] = useState<CareerRole[]>([])
  const [stage, setStage] = useState<SavedDiscovery["stage"]>("interests")
  const [completed, setCompleted] = useState<Record<string, ChallengeResult>>({})
  const [skipped, setSkipped] = useState<string[]>([])
  const [activeChallenge, setActiveChallenge] = useState<CareerRole | null>(null)
  const [challengeAnswers, setChallengeAnswers] = useState<[number | null, number | null]>([null, null])
  const [enjoyment, setEnjoyment] = useState<number | null>(null)
  const [feedback, setFeedback] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [openPath, setOpenPath] = useState<string | null>(null)
  const [savingCareer, setSavingCareer] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [persistenceError, setPersistenceError] = useState("")
  const [confirmSwitch, setConfirmSwitch] = useState(false)
  const { data: careerHistory } = useSWR<CareerHistory>("/api/career-journeys", fetchCareerHistory)
  const currentCareer = careerHistory?.active?.role ?? null
  const selectedCareer = selected ?? currentCareer

  useEffect(() => {
    if (restored.current || !savedData?.saved) return
    const saved = savedData.saved
    restored.current = true
    setAnswers(saved.answers)
    setRecommended(saved.recommended)
    setCompleted(saved.completed)
    setSkipped(saved.skipped)
    setStage(saved.stage)
    setStep(Math.min(saved.answers.length, questions.length - 1))
  }, [savedData, questions.length])

  const persist = async (snapshot: SavedDiscovery) => {
    try {
      const response = await fetch("/api/career-discovery", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(snapshot) })
      if (!response.ok && response.status !== 401) throw new Error("save")
      setPersistenceError("")
    } catch {
      setPersistenceError(ar ? "تعذر حفظ تقدمك الآن؛ يمكنك متابعة الاستكشاف." : "Progress could not be saved just now. You can keep exploring.")
    }
  }

  const candidates = useMemo(() => CAREER_ROLES.map((role) => {
    const weights = roleWeights[role]
    const raw = weights.reduce((total, row, index) => total + (answers[index] === undefined ? 0 : row[answers[index]]), 0)
    const max = weights.reduce((total, row) => total + Math.max(...row), 0)
    const interest = answers.length === questions.length ? Math.round(62 + (raw / max) * 36) : 0
    const challenge = completed[role]
    const match = challenge ? Math.round(interest * MATCH_WEIGHTS.interest + challenge.score * MATCH_WEIGHTS.practical) : interest
    const reason = answers.length ? questions.reduce<{ index: number; score: number }>((best, question, index) => {
      const score = weights[index][answers[index] ?? -1] ?? -1
      return score > best.score ? { index, score } : best
    }, { index: -1, score: -1 }) : { index: -1, score: -1 }
    const interestReason = reason.index >= 0
      ? ar ? `تتوافق إجابتك حول «${questionSet.ar[reason.index].options[answers[reason.index]]}» مع طبيعة هذا المسار.` : `Your answer about “${questionSet.en[reason.index].options[answers[reason.index]]}” connects with this path.`
      : trackDetails[role].reason[lang]
    return { role, interest, match, ...trackDetails[role], reason: interestReason }
  }).sort((first, second) => second.match - first.match), [answers, completed, lang, questions])

  const topTracks = (recommended.length ? recommended.map((role) => candidates.find((candidate) => candidate.role === role)!).filter(Boolean) : candidates.slice(0, 3))
  const challengeTrack = activeChallenge ? trackDetails[activeChallenge] : null
  const challengeProgress = Object.keys(completed).length + skipped.length
  const finalTracks = stage === "results" && challengeProgress > 0
    ? [...topTracks].sort((a, b) => b.match - a.match)
    : topTracks
  const careerLabel = (role: string) => role

  const persistSnapshot = (nextAnswers: number[], nextRecommended: CareerRole[], nextCompleted: Record<string, ChallengeResult>, nextSkipped: string[], nextStage: SavedDiscovery["stage"]) => {
    void persist({ answers: nextAnswers, recommended: nextRecommended, completed: nextCompleted, skipped: nextSkipped, stage: nextStage })
  }
  const chooseAnswer = (index: number) => {
    const nextAnswers = answers.map((answer, answerIndex) => answerIndex === step ? index : answer).concat(answers.length <= step ? [index] : [])
    setAnswers(nextAnswers)
    persistSnapshot(nextAnswers, recommended, completed, skipped, "interests")
  }
  const nextStep = () => {
    if (step < questions.length - 1) {
      const nextAnswers = answers.slice(0, step).concat(answers[step] ?? -1)
      persistSnapshot(nextAnswers, recommended, completed, skipped, "interests")
      setStep((value) => value + 1)
    } else {
      setStarted(false)
      setStage("challenges")
      const nextRecommended = candidates.slice(0, 3).map((candidate) => candidate.role)
      setRecommended(nextRecommended)
      persistSnapshot(answers, nextRecommended, completed, skipped, "challenges")
    }
  }
  const startChallenge = (role: CareerRole) => {
    setActiveChallenge(role)
    setChallengeAnswers([null, null])
    setEnjoyment(null)
    setFeedback(false)
  }
  const completeChallenge = () => {
    if (!activeChallenge || challengeAnswers.some((answer) => answer === null) || enjoyment === null) return
    const detail = trackDetails[activeChallenge]
    const first = challengeAnswers[0] === detail.challenge.correct[0] ? 78 : 56
    const second = challengeAnswers[1] === detail.challenge.correct[1] ? 78 : 56
    const score = Math.round((first + second) / 2 * 0.75 + enjoyment * 20 * 0.25)
    const result = { answers: challengeAnswers as [number, number], enjoyment, score }
    const nextCompleted = { ...completed, [activeChallenge]: result }
    const nextSkipped = skipped.filter((role) => role !== activeChallenge)
    setCompleted(nextCompleted)
    setSkipped(nextSkipped)
    setFeedback(true)
    persistSnapshot(answers, recommended, nextCompleted, nextSkipped, "challenges")
  }
  const skipChallenge = (role: CareerRole) => {
    const nextSkipped = completed[role] || skipped.includes(role) ? skipped : [...skipped, role]
    setSkipped(nextSkipped)
    persistSnapshot(answers, recommended, completed, nextSkipped, "challenges")
    setActiveChallenge(null)
    setFeedback(false)
  }
  const finishChallenges = () => {
    setStage("results")
    setActiveChallenge(null)
    persistSnapshot(answers, recommended, completed, skipped, "results")
  }

  const saveSelectedCareer = async () => {
    if (!selectedCareer) return
    if (currentCareer && currentCareer !== selectedCareer && !confirmSwitch) { setConfirmSwitch(true); return }
    setSavingCareer(true)
    setSaveError("")
    try { await onChooseCareer(selectedCareer) }
    catch (error) { setSaveError(error instanceof Error ? error.message : (ar ? "تعذر حفظ المسار. حاول مرة أخرى." : "We couldn’t save your career path. Please try again.")); setConfirmSwitch(false) }
    finally { setSavingCareer(false) }
  }

  const reset = () => {
    const empty = { answers: [], recommended: [], completed: {}, skipped: [], stage: "interests" as const }
    setStarted(false); setStep(0); setAnswers([]); setRecommended([]); setCompleted({}); setSkipped([]); setStage("interests"); setActiveChallenge(null); setSelected(null); setSaveError("")
    persistSnapshot(empty.answers, empty.recommended, empty.completed, empty.skipped, empty.stage)
  }

  return (
    <div className="view-stack discover-flow">
      <div className="page-intro"><div><p className="eyebrow">{ar ? "اكتشف ما يناسبك" : "A LITTLE CURIOSITY GOES A LONG WAY"}</p><h1>{ar ? "رحلة اكتشاف مسارك" : "Discover your direction"}</h1><p className="muted">{ar ? "استكشف نقاط قوتك، ثم جرّب واقع المسارات قبل اختيار خطوتك التالية." : "Explore your strengths, then get a feel for the work before choosing your next step."}</p></div><span className="intro-icon"><Compass size={24} /></span></div>

      {stage === "interests" && !started && answers.length < questions.length && <section className="panel assessment-intro"><div className="assessment-symbol"><Target size={27} /></div><div className="assessment-body"><span className="demo-tag inline-tag"><Sparkles size={12} />{ar ? "استكشاف شخصي" : "PERSONAL CAREER EXPLORATION"}</span><h2>{ar ? "أفكارك هي نقطة البداية" : "Start with what makes you, you"}</h2><p className="muted">{ar ? "أجب عن ٥ أسئلة حول اهتماماتك وطريقة تفكيرك وتفضيلاتك. لا توجد إجابات صحيحة أو خاطئة؛ سنستخدمها لاختيار ثلاثة مسارات تستحق التجربة." : "Answer 5 short questions about your interests, thinking style, and preferences. There are no right or wrong answers; we’ll use them to choose three paths worth trying."}</p><div className="assessment-meta"><span><CircleHelp size={15} />{ar ? "٥ أسئلة" : "5 questions"}</span><span><Rocket size={15} />{ar ? "حوالي دقيقتين" : "About 2 minutes"}</span><span><Sparkles size={15} />{ar ? "ثم تحديات قصيرة" : "Then short challenges"}</span></div><button className="button button-primary" onClick={() => { setStarted(true); setStep(Math.min(step, questions.length - 1)) }}>{answers.length ? (ar ? "متابعة التقييم" : "Continue assessment") : (ar ? "ابدأ التقييم" : "Begin assessment")}<ArrowRight size={16} /></button></div></section>}

      {stage === "interests" && started && <section className="panel assessment-panel"><div className="assessment-top"><div><p className="eyebrow">{ar ? `المرحلة ${step + 1} من ${questions.length}` : `QUESTION ${step + 1} OF ${questions.length}`}</p><h2>{questions[step].group}</h2></div><span className="step-counter">{String(step + 1).padStart(2, "0")} / {String(questions.length).padStart(2, "0")}</span></div><div className="step-track"><span style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div><h3 className="question-title">{questions[step].title}</h3><div className="answer-list">{questions[step].options.map((option, index) => <button type="button" key={option} className={`answer-option ${answers[step] === index ? "selected" : ""}`} aria-pressed={answers[step] === index} onClick={() => chooseAnswer(index)}><span className="answer-radio">{answers[step] === index && <span />}</span><span>{option}</span><ChevronRight size={16} /></button>)}</div><div className="assessment-actions"><button className="button button-quiet" onClick={() => step === 0 ? setStarted(false) : setStep((value) => value - 1)}><ArrowLeft size={15} />{ar ? "السابق" : "Back"}</button><button className="button button-primary" disabled={answers[step] === undefined} onClick={nextStep}>{step === questions.length - 1 ? (ar ? "استكشف المسارات" : "Explore my paths") : (ar ? "السؤال التالي" : "Next question")}<ArrowRight size={15} /></button></div></section>}

      {(stage === "challenges" || stage === "results") && <>
        {stage === "challenges" && <section className="try-before-heading"><div><p className="eyebrow"><Sparkles size={13} />{ar ? "المرحلة الثانية · اكتشف قبل أن تختار" : "STAGE 2 · CAREER PREVIEWS"}</p><h2>{ar ? "جرّب قبل أن تختار" : "Try Before You Choose"}</h2><p>{ar ? "اكتشف كيف تبدو طبيعة كل مسار عبر تحديات قصيرة وتفاعلية." : "Discover what each career feels like through short, interactive challenges."}</p></div><div className="challenge-progress"><strong>{challengeProgress}<span> / 3</span></strong><span>{ar ? "مسارات جُرّبت أو تم تجاوزها" : "explored or skipped"}</span><div className="step-track"><span style={{ width: `${(challengeProgress / 3) * 100}%` }} /></div></div></section>}

        {stage === "challenges" && <div className="career-results discover-track-grid">{topTracks.map((track, index) => {
          const Icon = track.icon
          const result = completed[track.role]
          const isSkipped = skipped.includes(track.role)
          return <article className={`career-card discover-track-card ${result ? "is-complete" : ""}`} key={track.role}><div className="career-card-top"><span className={`career-symbol career-symbol-${index}`}><Icon aria-hidden="true" /></span><span className={`track-status ${result ? "status-done" : isSkipped ? "status-skipped" : ""}`}>{result ? <><CheckCircle2 aria-hidden="true" />{ar ? "اكتمل" : "Complete"}</> : isSkipped ? (ar ? "تم التجاوز" : "Skipped") : (ar ? "٣–٥ دقائق" : "3–5 min")}</span></div><h3>{track.role}</h3><p className="career-reason">{track.description[lang]}</p><div className="track-match-note"><Target aria-hidden="true" /><span>{track.reason}</span></div><div className="track-task-preview"><strong>{ar ? "تحدٍ عملي" : "A practical challenge"}</strong><span>{track.challenge.ability[lang]}</span></div>{result && <div className="track-result-mini"><span>{ar ? "ملاءمة مبدئية" : "Current fit"}<strong>{track.match}%</strong></span><span>{ar ? "نتيجة التحدي" : "Challenge"}<strong>{result.score}/100</strong></span></div>}<button type="button" className={`button ${result ? "button-outline" : "button-primary"} career-try-button`} onClick={() => startChallenge(track.role)}>{result ? (ar ? "إعادة التجربة" : "Try again") : isSkipped ? (ar ? "ابدأ التحدي" : "Start challenge") : (ar ? "ابدأ التحدي" : "Start challenge")}<ArrowRight aria-hidden="true" /></button>{!result && !isSkipped && <button type="button" className="challenge-skip-link" onClick={() => skipChallenge(track.role)}>{ar ? "تجاوز هذا التحدي" : "Skip this challenge"}</button>}</article>
        })}</div>}

        {stage === "challenges" && <div className="challenge-stage-footer"><p><LockKeyhole aria-hidden="true" />{ar ? "لا تحتاج إلى خبرة سابقة. تخطي أي تحدٍ لا يخفض ملاءمتك." : "No prior experience needed. Skipping a challenge never lowers your match."}</p><button type="button" className="button button-secondary" disabled={challengeProgress < 3} onClick={finishChallenges}>{ar ? "عرض تطابقاتي النهائية" : "See my final matches"}<ArrowRight aria-hidden="true" /></button></div>}

        {stage === "results" && <>
          <section className="result-banner"><div className="result-spark"><Sparkles size={23} /></div><div><span className="demo-tag inline-tag">{ar ? "نتائج استكشافك" : "YOUR EXPLORATION RESULTS"}</span><h2>{ar ? "أفضل ٣ مسارات مهنية لك" : "Your Top 3 Career Matches"}</h2><p>{ar ? "مؤشرات إرشادية تساعدك على الاستكشاف وليست تنبؤات مؤكدة." : "Directional signals to guide exploration—not scientifically certain predictions."}</p></div><button className="button button-outline" onClick={reset}>{ar ? "ابدأ من جديد" : "Start over"}</button></section>
          <div className="results-heading"><div><p className="eyebrow">{ar ? "مسارات تستحق الاستكشاف" : "WORTH EXPLORING"}</p><h2>{ar ? "أفضل تطابقاتك" : "Your top matches"}</h2></div><span className="muted small-copy">{ar ? "مبنية على اهتماماتك والتحديات المكتملة" : "Based on your interests and completed challenges"}</span></div>
          <div className="career-results final-match-grid">{finalTracks.map((track, index) => {
            const Icon = track.icon
            const result = completed[track.role]
            return <article className={`career-card final-match-card ${selectedCareer === track.role ? "career-selected" : ""}`} key={track.role}><div className="career-card-top"><span className={`career-symbol career-symbol-${index}`}><Icon aria-hidden="true" /></span><div className="career-match"><strong>{track.match}%</strong><span>{ar ? "مؤشر ملاءمة" : "fit indicator"}</span></div></div><h3>{track.role}</h3><p className="career-reason">{track.reason}</p><div className="match-breakdown"><span>{ar ? "الاهتمامات والشخصية" : "Interest compatibility"}<strong>{track.interest}%</strong></span><div className="step-track"><span style={{ width: `${track.interest}%` }} /></div><span>{ar ? "التحدي العملي" : "Practical challenge"}<strong>{result ? `${result.score}/100` : ar ? "لم يُستكمل" : "Not completed"}</strong></span>{result && <div className="step-track"><span style={{ width: `${result.score}%` }} /></div>}</div><div className="career-details final-career-details"><p><strong>{ar ? "طبيعة العمل" : "What you may do"}</strong>{track.work[lang]}</p><p><strong>{ar ? "مهارات قد تستمتع بتطويرها" : "Skills you may enjoy developing"}</strong></p><div className="skill-chip-list">{track.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div><p><strong>{ar ? "خطوتك التالية" : "Suggested next step"}</strong>{track.next[lang]}</p></div><button className="button button-secondary career-cta" onClick={() => { setSelected(track.role); setConfirmSwitch(false); setSaveError("") }}>{selectedCareer === track.role ? <><Check size={16} />{ar ? "المسار المحدد" : "Selected path"}</> : <>{ar ? "استكشف هذا المسار" : "Explore This Career"}<ChevronRight size={16} /></>}</button></article>
          })}</div>
          <section className="track-comparison"><div><p className="eyebrow">{ar ? "مقارنة سريعة" : "SIDE BY SIDE"}</p><h3>{ar ? "ما الفرق بين هذه المسارات؟" : "How these paths differ"}</h3></div><div className="comparison-grid">{finalTracks.map((track) => <article key={track.role}><strong>{track.role}</strong><span>{track.work[lang]}</span><div className="skill-chip-list">{track.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}</div></article>)}</div><p className="career-match-disclaimer">{ar ? "تُستخدم الأوزان القابلة للضبط (الاهتمامات ٧٠٪، والتحدي العملي ٣٠٪) عند توفر نتيجة عملية. عند تخطي كل التحديات تبقى التوصيات مبنية على الاهتمامات وحدها. هذه مؤشرات استكشافية وليست قياساً علمياً أو ضماناً مهنياً." : "When challenge evidence is available, configurable weights combine interests (70%) and practical exploration (30%). If all challenges are skipped, interest-based recommendations remain unchanged. These are exploratory signals, not a scientific measure or career guarantee."}</p></section>
          <p className="explore-all-note">{ar ? "لست متأكداً بعد؟ يمكنك استكشاف المسارات الثلاثة قبل اتخاذ قرارك." : "Not sure yet? You can explore all three tracks before making your decision."}</p>
          {selectedCareer && <div className="selection-banner"><div><strong>{currentCareer && currentCareer !== selectedCareer ? (ar ? `المسار الحالي: ${careerLabel(currentCareer)}` : `Current path: ${careerLabel(currentCareer)}`) : (ar ? `اختيار رائع: ${careerLabel(selectedCareer)}` : `Great choice: ${careerLabel(selectedCareer)}`)}</strong><span>{currentCareer && currentCareer !== selectedCareer ? (ar ? "سيتم حفظ سجل رحلتك السابقة قبل بدء المسار الجديد." : "Your previous career journey will be kept before starting the new path.") : (ar ? "سيتم حفظ اختيارك في حسابك قبل فتح خارطة الطريق." : "Your choice will be saved before opening your learning roadmap.")}</span></div><button className="button button-primary" disabled={savingCareer} onClick={() => void saveSelectedCareer()}>{savingCareer ? (ar ? "جارٍ الحفظ…" : "Saving…") : confirmSwitch ? (ar ? "تأكيد تغيير المسار" : "Confirm career switch") : currentCareer && currentCareer !== selectedCareer ? (ar ? "مراجعة تغيير المسار" : "Review career switch") : (ar ? "افتح خارطة الطريق" : "Open my roadmap")}<ArrowRight size={16} /></button></div>}
          {confirmSwitch && <div className="career-switch-confirm" role="status"><span>{ar ? "سيبقى سجل المسار السابق محفوظاً." : "Your previous career journey stays in your history."}</span><button type="button" className="button button-quiet" onClick={() => { setSelected(currentCareer); setConfirmSwitch(false) }}>{ar ? "إلغاء" : "Cancel"}</button></div>}
          {saveError && <p className="form-error" role="alert">{saveError}</p>}
        </>}
        {persistenceError && <p className="career-match-disclaimer" role="status">{persistenceError}</p>}
      </>}

      {activeChallenge && challengeTrack && <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveChallenge(null) }}><section className="challenge-dialog discover-challenge-dialog" role="dialog" aria-modal="true" aria-labelledby="discover-challenge-title"><div className="dialog-header"><span className="challenge-dialog-icon"><challengeTrack.icon aria-hidden="true" /></span><button type="button" className="challenge-close" aria-label={ar ? "إغلاق التحدي" : "Close challenge"} onClick={() => setActiveChallenge(null)}><X aria-hidden="true" /></button></div><p className="eyebrow">{ar ? "تحدٍ عملي · نحو ٣–٥ دقائق" : "PRACTICAL CHALLENGE · ABOUT 3–5 MIN"}</p><h2 id="discover-challenge-title">{activeChallenge}</h2><p className="discover-instruction">{ar ? "اقرأ الموقف واختر الخطوة التي ستجربها أولاً. لا تحتاج إلى خبرة سابقة؛ فكّر بصوتك المعتاد." : "Read the scenario and choose the step you would try first. No prior experience is needed—use your everyday reasoning."}</p><p className="challenge-question">{challengeTrack.challenge.context[lang]}</p>{challengeTrack.challenge.task[lang].map((prompt, index) => <fieldset className="discover-question-group" key={prompt}><legend>{index + 1}. {prompt}</legend><div className="challenge-options">{challengeTrack.challenge.options[lang][index].map((option, optionIndex) => <button type="button" key={option} className={`challenge-option ${challengeAnswers[index] === optionIndex ? "selected" : ""} ${feedback && optionIndex === challengeTrack.challenge.correct[index] ? "answer-correct" : ""} ${feedback && challengeAnswers[index] === optionIndex && optionIndex !== challengeTrack.challenge.correct[index] ? "answer-wrong" : ""}`} aria-pressed={challengeAnswers[index] === optionIndex} onClick={() => { if (!feedback) setChallengeAnswers((current) => current.map((answer, answerIndex) => answerIndex === index ? optionIndex : answer) as [number | null, number | null]) }}><span className="answer-radio">{challengeAnswers[index] === optionIndex && <span />}</span><span>{option}</span></button>)}</div>{feedback && <p className="discover-reasoning"><CheckCircle2 aria-hidden="true" />{challengeTrack.challenge.why[lang][index]}</p>}</fieldset>)}<fieldset className="discover-enjoyment"><legend>{ar ? "كيف وجدت هذا النوع من التفكير؟" : "How did this kind of thinking feel to you?"}</legend><div role="group" aria-label={ar ? "مدى الاستمتاع" : "How engaging this felt"}>{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} aria-pressed={enjoyment === value} className={enjoyment === value ? "selected" : ""} onClick={() => setEnjoyment(value)}>{value}</button>)}</div><span>{ar ? "لم أستمتع به كثيراً" : "Not for me"}<span aria-hidden="true"> · </span>{ar ? "استمتعت به" : "Really enjoyed it"}</span></fieldset>{feedback && <div className="discover-feedback" role="status"><strong>{ar ? "ما الذي أظهرته؟" : "What you showed"}</strong><p>{ar ? "اختياراتك تعكس بعض مهارات التفكير المناسبة لهذا المسار. الإجابة المختلفة فرصة للتعلّم وليست حكماً على ملاءمتك للمهنة." : "Your choices reveal some of the thinking used in this path. A different answer is a learning moment, not a verdict on your career fit."}</p><strong>{ar ? "نقطة قوة" : "A strength"}</strong><p>{challengeTrack.challenge.ability[lang]}</p><strong>{ar ? "فكّر في المرة القادمة" : "A next-time tip"}</strong><p>{challengeTrack.challenge.why[lang][challengeAnswers[0] === challengeTrack.challenge.correct[0] ? 1 : 0]}</p></div>}<div className="dialog-actions"><button type="button" className="button button-quiet" onClick={() => skipChallenge(activeChallenge)}>{ar ? "تجاوز التحدي" : "Skip challenge"}</button>{feedback ? <button type="button" className="button button-primary" onClick={() => setActiveChallenge(null)}>{ar ? "حفظ والمتابعة" : "Save and continue"}<Check aria-hidden="true" /></button> : <button type="button" className="button button-primary" disabled={challengeAnswers.some((answer) => answer === null) || enjoyment === null} onClick={completeChallenge}>{ar ? "عرض ملاحظاتي" : "See my feedback"}<ArrowRight aria-hidden="true" /></button>}</div></section></div>}

      {careerHistory?.authenticated && careerHistory.history.length > 0 && <section className="career-history-panel" aria-labelledby="career-history-title"><div><p className="eyebrow">{ar ? "تاريخ المسارات" : "CAREER HISTORY"}</p><h3 id="career-history-title">{ar ? "رحلاتك المهنية المحفوظة" : "Your saved career journeys"}</h3></div><ul>{careerHistory.history.slice(0, 4).map((journey) => <li key={journey.id}><span>{journey.role}</span><small>{journey.endedAt ? (ar ? "مؤرشف" : "Archived") : (ar ? "المسار الحالي" : "Current path")} · {new Intl.DateTimeFormat(ar ? "ar" : "en", { dateStyle: "medium" }).format(new Date(journey.selectedAt))}</small></li>)}</ul></section>}
    </div>
  )
}

type CareerHistory = { authenticated: boolean; active: { role: string } | null; history: { id: string; role: string; selectedAt: string; endedAt: string | null }[] }
const fetchCareerHistory = async (url: string): Promise<CareerHistory> => {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error("Career history unavailable")
  return response.json()
}
