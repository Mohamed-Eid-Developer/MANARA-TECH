"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowRight,
  BookOpen,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  Compass,
  FileSearch,
  FolderKanban,
  GraduationCap,
  Route,
  Sparkles,
  Target,
} from "lucide-react"
import type { Language, Section } from "./types"

type Journey = Extract<Section, "discover" | "analyze">

const stageIcons = [Compass, FileSearch, Route, BookOpen, Target, FolderKanban, ChartNoAxesCombined] as const

const copy = {
  en: {
    kicker: "THE PLATFORM JOURNEY",
    title: "How It Works",
    lead: "Start with a career question or a role in mind. Explore each stage of the shared learning journey, from a first direction to visible progress.",
    choicesLabel: "CHOOSE YOUR STARTING POINT",
    choices: [
      { id: "discover" as const, eyebrow: "FOR THE CURIOUS", title: "Discover My Path", text: "Explore career directions through an interest assessment and short, practical challenges.", action: "Start with discovery" },
      { id: "analyze" as const, eyebrow: "FOR THE FOCUSED", title: "Analyze My Career", text: "Already have a target role? Skip discovery and start with your CV and skills.", action: "Start with my role" },
    ],
    bridge: "Both starting points lead into the same skill assessment, learning resources, projects, and progress tools.",
    stageLabel: "STAGE",
    explore: "Explore Details",
    hide: "Hide Details",
    actionsLabel: "What you do",
    featuresLabel: "Available in the platform",
    outcomeLabel: "Your outcome",
    stages: [
      {
        title: "Discover Your Direction",
        summary: "Explore technology roles that connect with your interests, strengths, and working style.",
        tasks: ["Answer five short questions about your interests, strengths, preferences, and skills.", "Compare your three suggested roles and open their role insights.", "Try a career mini-experience, then choose a direction to continue."],
        features: ["A five-question discovery demo with three directional career matches.", "Role descriptions and mini-challenges for selected paths; results are guidance, not a career guarantee."],
        outcome: "A thoughtful first direction to explore. Already know your goal? Skip straight to Stage 02.",
      },
      {
        title: "Assess Your Skills",
        summary: "Compare a target role with your experience, then validate skills through tailored questions.",
        tasks: ["Choose a career and experience level.", "Optionally upload a PDF CV and complete a short role-specific assessment.", "Review the strengths, skill evidence, and development areas in your report."],
        features: ["CV text extraction and role-focused assessment questions.", "A report that separates CV signals from answer evidence and shows role references and skill gaps."],
        outcome: "A role-specific snapshot of demonstrated skills and practical areas to focus on next.",
      },
      {
        title: "Build Your Learning Roadmap",
        summary: "Turn the assessment into a clear sequence of topics and next steps for your selected role.",
        tasks: ["Review the recommended stages and the skills each one covers.", "Use the suggested learning sequence to decide what to work on first.", "Open related resources and project ideas from the roadmap."],
        features: ["A staged development roadmap in the assessment report, with suggested pace, focus, and milestones.", "A role-based learning roadmap with recommended resources in the learning space."],
        outcome: "A more manageable route from your current evidence toward the skills your target role references.",
      },
      {
        title: "Learn With Curated Resources",
        summary: "Find role-specific learning links, keep track of what you have opened, and get help with concepts.",
        tasks: ["Choose a resource for your current learning goal.", "Open the linked lesson or course, then save it or mark it complete when signed in.", "Ask the learning mentor about a concept or your next step."],
        features: ["A curated, role-based library with free learning resources and premium course links to specific lessons or programs.", "Saved resources and completion tracking for signed-in learners, plus an AI learning mentor."],
        outcome: "A focused resource list and a place to ask questions as you learn. Course availability and pricing are set by the linked provider.",
      },
      {
        title: "Practice & Validate",
        summary: "Use role-specific questions and career preview challenges to check your understanding and review feedback.",
        tasks: ["Answer the tailored questions in a career assessment.", "Try an available mini-challenge and compare your answer with its explanation.", "Use the report to identify what to revisit."],
        features: ["A short, role-specific skills assessment with answer-based findings.", "Mini-challenges with feedback in the discovery demo for supported roles."],
        outcome: "A clearer view of what your answers demonstrate and what may need more practice; this is not continuous skill tracking.",
      },
      {
        title: "Build Real Projects",
        summary: "Capture practical work in a portfolio so your learning has something concrete to point to.",
        tasks: ["Add a project title, description, and the tools or skills you used.", "Update its status as planned, in progress, or completed.", "Return to your saved project list as your work develops."],
        features: ["A portfolio tracker that saves project details to your account.", "Project status editing and a saved portfolio entry for your own presentation."],
        outcome: "A growing portfolio record of hands-on work. Project feedback is not currently part of this tracker.",
      },
      {
        title: "Prepare & Grow",
        summary: "Bring your assessment and learning activity together to see your progress and choose a next step.",
        tasks: ["Revisit your assessment snapshot and development priorities.", "Keep your career direction and learning interests up to date.", "Check your XP, learning streak, and saved learning progress."],
        features: ["Career readiness and skill-gap views in the assessment report.", "A learner dashboard with sample XP and streak values in the public demo, account-backed values for signed-in learners, and saved resource and project activity."],
        outcome: "A clearer picture of your learning momentum and a grounded next step—not a hiring promise.",
      },
    ],
  },
  ar: {
    kicker: "رحلتك عبر المنصة",
    title: "كيف تعمل المنصة؟",
    lead: "ابدأ بسؤال مهني أو بدور مستهدف. استكشف مراحل رحلة التعلّم المشتركة، من تحديد الاتجاه إلى متابعة التقدم.",
    choicesLabel: "اختر نقطة البداية",
    choices: [
      { id: "discover" as const, eyebrow: "لمن يبحث عن اتجاه", title: "اكتشف مساري", text: "استكشف المسارات المهنية عبر تقييم للاهتمامات وتحديات عملية قصيرة.", action: "ابدأ بالاكتشاف" },
      { id: "analyze" as const, eyebrow: "لمن لديه هدف", title: "حلّل مساري المهني", text: "هل حددت دوراً مستهدفاً؟ تجاوز الاكتشاف وابدأ بسيرتك ومهاراتك.", action: "ابدأ بدوري المستهدف" },
    ],
    bridge: "تصل نقطتا البداية إلى تقييم المهارات نفسه، وموارد التعلّم والمشاريع وأدوات متابعة التقدم.",
    stageLabel: "المرحلة",
    explore: "استكشف التفاصيل",
    hide: "إخفاء التفاصيل",
    actionsLabel: "ما الذي ستفعله",
    featuresLabel: "المتاح في المنصة",
    outcomeLabel: "النتيجة المتوقعة",
    stages: [
      {
        title: "اكتشف اتجاهك",
        summary: "استكشف أدواراً تقنية تتوافق مع اهتماماتك ونقاط قوتك وأسلوب عملك.",
        tasks: ["أجب عن خمسة أسئلة قصيرة حول اهتماماتك ونقاط قوتك وتفضيلاتك ومهاراتك.", "قارن بين المسارات الثلاثة المقترحة وافتح تفاصيلها.", "جرّب تجربة مهنية مصغّرة، ثم اختر اتجاهاً للمتابعة."],
        features: ["تقييم توضيحي من خمسة أسئلة وثلاثة مسارات مهنية إرشادية.", "أوصاف للأدوار وتحديات مصغّرة لمسارات محددة؛ النتائج إرشادية وليست ضماناً مهنياً."],
        outcome: "اتجاه أولي يستحق الاستكشاف. إذا كان هدفك واضحاً، يمكنك الانتقال مباشرة إلى المرحلة الثانية.",
      },
      {
        title: "قيّم مهاراتك",
        summary: "قارن الدور المستهدف بخبراتك، ثم تحقّق من المهارات عبر أسئلة مخصصة.",
        tasks: ["اختر المهنة ومستوى الخبرة.", "ارفع سيرة ذاتية بصيغة PDF اختيارياً، وأكمل تقييماً قصيراً مرتبطاً بالدور.", "راجع نقاط القوة وأدلة المهارات ومجالات التطوير في تقريرك."],
        features: ["استخراج نص السيرة وأسئلة تقييم مرتبطة بالدور.", "تقرير يفصل بين مؤشرات السيرة وأدلة الإجابات، ويعرض مرجعاً للدور وفجوات المهارات."],
        outcome: "ملخص لمهاراتك التي أظهرتها ومجالات عملية يمكنك التركيز عليها تالياً.",
      },
      {
        title: "ابنِ خارطة تعلّمك",
        summary: "حوّل نتائج التقييم إلى تسلسل واضح للموضوعات والخطوات التالية في المسار المختار.",
        tasks: ["راجع المراحل المقترحة والمهارات التي تغطيها كل مرحلة.", "استخدم ترتيب التعلّم المقترح لتحديد ما تبدأ به.", "افتح الموارد وأفكار المشاريع المرتبطة بالخارطة."],
        features: ["خارطة تطوير متدرجة في تقرير التقييم، مع وتيرة وتركيز ومحطات مقترحة.", "خارطة تعلّم بحسب المهنة، تتضمن موارد مقترحة في مساحة التعلّم."],
        outcome: "مسار أوضح للانتقال من أدلتك الحالية إلى المهارات التي يشير إليها الدور المستهدف.",
      },
      {
        title: "تعلّم بموارد مختارة",
        summary: "اعثر على روابط تعلّم مرتبطة بدورك، وتابع ما فتحته، واطلب المساعدة في المفاهيم.",
        tasks: ["اختر مورداً يناسب هدفك التعليمي الحالي.", "افتح الدرس أو الدورة المرتبطة، ثم احفظها أو حدّدها كمكتملة بعد تسجيل الدخول.", "اسأل مرشد التعلّم عن مفهوم أو خطوتك التالية."],
        features: ["مكتبة بحسب المسار تضم موارد مجانية وروابط لدورات مدفوعة محددة.", "حفظ الموارد وتتبع إكمالها للمستخدمين المسجلين، إضافة إلى مرشد تعلّم بالذكاء الاصطناعي."],
        outcome: "قائمة موارد مركزة ومساحة لطرح الأسئلة أثناء التعلّم. يحدد المزوّد توفر الدورات وأسعارها.",
      },
      {
        title: "تدرّب وتحقّق",
        summary: "استخدم أسئلة مرتبطة بدورك وتحديات مهنية مصغّرة لمراجعة فهمك والتغذية الراجعة.",
        tasks: ["أجب عن الأسئلة المخصصة في تقييم المسار المهني.", "جرّب تحدياً مصغّراً متاحاً وقارن إجابتك بشرحها.", "استخدم التقرير لتحديد ما يستحق المراجعة."],
        features: ["تقييم قصير للمهارات المرتبطة بالدور، مع نتائج مبنية على الإجابات.", "تحديات مصغّرة مع ملاحظات في تجربة الاكتشاف التجريبية للمسارات المدعومة."],
        outcome: "صورة أوضح لما أظهرته إجاباتك وما قد يحتاج إلى مزيد من التدريب؛ لا تتبع المنصة مستوى المهارة باستمرار.",
      },
      {
        title: "أنجز مشاريع عملية",
        summary: "وثّق عملك العملي في ملف مشاريع لتعرض شيئاً ملموساً من تعلّمك.",
        tasks: ["أضف عنوان المشروع ووصفه والأدوات أو المهارات التي استخدمتها.", "حدّث حالته إلى مخطط له أو قيد التنفيذ أو مكتمل.", "ارجع إلى قائمة مشاريعك المحفوظة مع تطور عملك."],
        features: ["متتبع ملفات مشاريع يحفظ تفاصيلها في حسابك.", "تعديل حالة المشروع وسجل للأعمال التي تختار وصفها."],
        outcome: "سجل متنامٍ لأعمالك التطبيقية. لا تتضمن أداة المشاريع حالياً ميزة لتقييم المشاريع.",
      },
      {
        title: "استعد وتطوّر",
        summary: "اجمع بين التقييم ونشاط التعلّم لمراجعة تقدمك واختيار خطوتك التالية.",
        tasks: ["راجع ملخص التقييم وأولويات التطوير.", "حدّث المسار المهني واهتمامات التعلّم عند الحاجة.", "تابع نقاط الخبرة وسلسلة التعلّم والموارد المحفوظة."],
        features: ["عرض الجاهزية المهنية وفجوات المهارات في تقرير التقييم.", "لوحة متعلّم تعرض نقاط الخبرة وسلسلة التعلّم بقيم تجريبية في العرض العام وقيم الحساب للمستخدمين المسجلين، إلى جانب نشاط الموارد والمشاريع المحفوظة."],
        outcome: "رؤية أوضح لزخم تعلّمك وخطوة عملية تالية، من دون وعود بالتوظيف.",
      },
    ],
  },
}

export function HowItWorksSection({ lang, onStartJourney }: { lang: Language; onStartJourney: (journey: Journey) => void }) {
  const t = copy[lang]
  const timelineRef = useRef<HTMLOListElement>(null)
  const [expandedStage, setExpandedStage] = useState<number | null>(null)
  const [activeStage, setActiveStage] = useState(0)

  useEffect(() => {
    const timeline = timelineRef.current
    if (!timeline) return

    const rows = Array.from(timeline.querySelectorAll<HTMLElement>(".platform-journey-row"))
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      rows.forEach((row) => row.classList.add("is-visible"))
      return
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add("is-visible")
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: "0px 0px -28px 0px" })

    rows.forEach((row) => observer.observe(row))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="public-section how-it-works-section" id="how-it-works" aria-labelledby="how-it-works-title" dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="section-heading">
        <span className="section-kicker">{t.kicker}</span>
        <h2 id="how-it-works-title">{t.title}</h2>
        <p>{t.lead}</p>
      </div>

      <div className="platform-journey-start" aria-label={t.choicesLabel}>
        <p className="platform-journey-start-label">{t.choicesLabel}</p>
        <div className="platform-journey-start-grid">
          {t.choices.map((choice) => {
            const Icon = choice.id === "discover" ? Compass : Target
            return (
              <button
                className={`platform-journey-start-card platform-journey-start-${choice.id}`}
                key={choice.id}
                type="button"
                onClick={() => onStartJourney(choice.id)}
              >
                <span className="platform-journey-start-icon"><Icon size={19} aria-hidden="true" /></span>
                <span className="platform-journey-start-copy">
                  <span className="platform-journey-start-eyebrow">{choice.eyebrow}</span>
                  <strong>{choice.title}</strong>
                  <span>{choice.text}</span>
                  <span className="platform-journey-start-action">{choice.action}<ArrowRight size={15} aria-hidden="true" /></span>
                </span>
              </button>
            )
          })}
        </div>
        <p className="platform-journey-bridge"><span aria-hidden="true" /><span>{t.bridge}</span></p>
      </div>

      <ol className="platform-journey-timeline" ref={timelineRef} aria-label={t.title}>
        {t.stages.map((stage, index) => {
          const Icon = stageIcons[index]
          const isExpanded = expandedStage === index
          const isActive = activeStage === index
          const detailsId = `platform-journey-stage-${index + 1}-details`

          return (
            <li className="platform-journey-row" key={stage.title}>
              <article className={`platform-journey-card ${isActive ? "is-active" : ""}`}>
                <div className="platform-journey-card-heading">
                  <span className="platform-journey-icon"><Icon size={19} aria-hidden="true" /></span>
                  <span className="platform-journey-step-label">{t.stageLabel} 0{index + 1} <span>· 07</span></span>
                </div>
                <h3>{stage.title}</h3>
                <p className="platform-journey-summary">{stage.summary}</p>
                <button
                  className="platform-journey-toggle"
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={detailsId}
                  onClick={() => {
                    setActiveStage(index)
                    setExpandedStage(isExpanded ? null : index)
                  }}
                >
                  <span>{isExpanded ? t.hide : t.explore}</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </button>
                <div
                  className="platform-journey-details"
                  id={detailsId}
                  data-open={isExpanded}
                  aria-hidden={!isExpanded}
                  inert={!isExpanded}
                >
                  <div className="platform-journey-details-inner">
                    <div className="platform-journey-detail-group">
                      <h4>{t.actionsLabel}</h4>
                      <ul>{stage.tasks.map((task) => <li key={task}><Check size={14} aria-hidden="true" /><span>{task}</span></li>)}</ul>
                    </div>
                    <div className="platform-journey-detail-group">
                      <h4>{t.featuresLabel}</h4>
                      <ul>{stage.features.map((feature) => <li key={feature}><Sparkles size={14} aria-hidden="true" /><span>{feature}</span></li>)}</ul>
                    </div>
                    <div className="platform-journey-outcome">
                      <span className="platform-journey-outcome-icon"><GraduationCap size={16} aria-hidden="true" /></span>
                      <span><strong>{t.outcomeLabel}</strong><span>{stage.outcome}</span></span>
                    </div>
                  </div>
                </div>
              </article>
              <span className="platform-journey-node" aria-hidden="true">0{index + 1}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
