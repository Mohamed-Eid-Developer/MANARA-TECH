import "server-only"

import type {
  CareerDiscoveryResult,
  CareerRecommendation,
  CareerTrackId,
  DiscoveryQuestion,
  LocalizedText,
} from "./career-discovery-types"

export const CAREER_DISCOVERY_VERSION = "career-discovery-v2"
export const CAREER_DISCOVERY_ROLE = "Career Discovery"
export const CAREER_DISCOVERY_LEVEL = "entry"
export const CAREER_DISCOVERY_WEIGHTS = { practical: 50, thinking: 35, preference: 15 } as const

const localized = (en: string, ar: string): LocalizedText => ({ en, ar })

type Trait = "analytical" | "detail" | "problemSolving" | "adaptability" | "teamwork" | "logic"
type OptionId = "a" | "b" | "c" | "d"
type TrackScores = Partial<Record<CareerTrackId, number>>

interface InternalOption {
  id: OptionId
  label: LocalizedText
  evidence: LocalizedText
  traitScore?: number
  preferenceScores?: TrackScores
}

interface InternalQuestion {
  id: string
  kind: "personality" | "practical"
  prompt: LocalizedText
  options: InternalOption[]
  trait?: Trait
  track?: CareerTrackId
  correctOption?: OptionId
  table?: DiscoveryQuestion["table"]
}

interface CareerProfile {
  role: CareerTrackId
  title: LocalizedText
  reality: LocalizedText
  learningCurve: LocalizedText
  skills: LocalizedText[]
  traitWeights: Record<Trait, number>
}

const questions: InternalQuestion[] = [
  {
    id: "q01",
    kind: "personality",
    trait: "analytical",
    prompt: localized(
      "You are asked to solve an unfamiliar task, but the goal is vague. What do you do first?",
      "طُلب منك حل مهمة غير مألوفة، لكن الهدف غير واضح. ما أول خطوة تتخذها؟",
    ),
    options: [
      { id: "a", label: localized("Clarify what a successful result looks like, then split the task into smaller questions.", "أحدد شكل النتيجة الناجحة، ثم أقسّم المهمة إلى أسئلة أصغر."), evidence: localized("You first define the outcome and break the work into smaller questions.", "بدأت بتحديد النتيجة وتقسيم العمل إلى أسئلة أصغر."), traitScore: 3 },
      { id: "b", label: localized("Try a small example and use the result to decide what to inspect next.", "أجرّب مثالاً صغيراً وأستخدم النتيجة لتحديد ما أفحصه تالياً."), evidence: localized("You prefer to learn from a small test before choosing the next step.", "تفضّل التعلّم من تجربة صغيرة قبل اختيار الخطوة التالية."), traitScore: 2 },
      { id: "c", label: localized("Sketch a few possible approaches and compare their trade-offs.", "أرسم عدة طرق ممكنة وأقارن بين مزاياها ومفاضلاتها."), evidence: localized("You compare several possible approaches before committing to one.", "تقارن بين عدة طرق ممكنة قبل الالتزام بإحداها."), traitScore: 2 },
      { id: "d", label: localized("Ask someone with context what has already been tried.", "أسأل شخصاً لديه سياق عمّا جُرّب من قبل."), evidence: localized("You seek context from someone who knows the situation before proceeding.", "تسعى لفهم السياق ممن يعرف الموقف قبل المتابعة."), traitScore: 1 },
    ],
  },
  {
    id: "q02",
    kind: "practical",
    track: "Data Analyst",
    prompt: localized("A weekly order report contains the values below. What is the best next step before reporting the average?", "يحتوي تقرير أسبوعي للطلبات على القيم أدناه. ما أفضل خطوة قبل عرض المتوسط؟"),
    table: {
      caption: localized("Orders recorded each day", "الطلبات المسجلة يومياً"),
      columns: [localized("Day", "اليوم"), localized("Orders", "الطلبات")],
      rows: [
        [localized("Monday", "الاثنين"), localized("40", "٤٠")],
        [localized("Tuesday", "الثلاثاء"), localized("Missing", "مفقود")],
        [localized("Wednesday", "الأربعاء"), localized("46", "٤٦")],
        [localized("Thursday", "الخميس"), localized("160", "١٦٠")],
        [localized("Friday", "الجمعة"), localized("44", "٤٤")],
      ],
    },
    options: [
      { id: "a", label: localized("Replace the missing value with 0 and include 160 so no records are removed.", "أستبدل القيمة المفقودة بصفر وأُبقي ١٦٠ كي لا تُحذف أي سجلات."), evidence: localized("Your answer would treat the blank as zero without first checking what it means.", "تتعامل إجابتك مع الخانة الفارغة كأنها صفر دون التحقق من معناها أولاً.") },
      { id: "b", label: localized("Check the source for Tuesday and Thursday, confirm the metric definition, then document a rule before calculating.", "أتحقق من المصدر ليومي الثلاثاء والخميس، وأراجع تعريف المؤشر، ثم أوثّق قاعدة المعالجة قبل الحساب."), evidence: localized("You prioritized checking the missing and unusual values against their source before summarizing.", "أعطيت الأولوية للتحقق من القيم المفقودة وغير المعتادة من مصدرها قبل التلخيص."),
      },
      { id: "c", label: localized("Delete Tuesday and Thursday automatically, then average the remaining days.", "أحذف يومي الثلاثاء والخميس تلقائياً، ثم أحسب متوسط الأيام المتبقية."), evidence: localized("Your answer would remove unusual rows before confirming whether they are errors.", "تحذف إجابتك الصفوف غير المعتادة قبل التأكد من كونها أخطاء."),
      },
      { id: "d", label: localized("Replace 160 with 45 because it is close to the other days, then calculate the average.", "أستبدل ١٦٠ بـ٤٥ لأنها قريبة من بقية الأيام، ثم أحسب المتوسط."), evidence: localized("Your answer would alter an extreme value based on nearby rows rather than validating it.", "تعدّل إجابتك قيمة متطرفة اعتماداً على الصفوف المجاورة بدلاً من التحقق منها."),
      },
    ],
    correctOption: "b",
  },
  {
    id: "q03",
    kind: "personality",
    trait: "detail",
    prompt: localized("You have several tasks due around the same time. How do you decide what to do first?", "لديك عدة مهام بمواعيد تسليم متقاربة. كيف تقرر ما تبدأ به؟"),
    options: [
      { id: "a", label: localized("List the deadlines, impact, and dependencies, then rank the work and check assumptions.", "أدوّن المواعيد والأثر والاعتماديات، ثم أرتب المهام وأتحقق من الافتراضات."), evidence: localized("You make deadlines, impact, and dependencies visible before prioritizing.", "تُظهر المواعيد والأثر والاعتماديات قبل ترتيب الأولويات."), traitScore: 3 },
      { id: "b", label: localized("Finish the shortest task first to build momentum, then review the remaining time.", "أنجز أقصر مهمة أولاً لاكتساب الزخم، ثم أراجع الوقت المتبقي."), evidence: localized("You use a quick, concrete win to build momentum and reassess the plan.", "تستخدم إنجازاً سريعاً وملموساً لاكتساب الزخم ثم تعيد تقييم الخطة."), traitScore: 2 },
      { id: "c", label: localized("Start with the task that feels most interesting and adjust if a deadline gets close.", "أبدأ بالمهمة الأكثر تشويقاً وأعدّل الخطة إذا اقترب موعد التسليم."), evidence: localized("You let curiosity guide the first step and adapt as deadlines approach.", "تدع الفضول يوجّه خطوتك الأولى وتتكيف مع اقتراب المواعيد."), traitScore: 1 },
      { id: "d", label: localized("Confirm priorities with the people involved and make a shared plan.", "أؤكد الأولويات مع المعنيين وأضع خطة مشتركة."), evidence: localized("You align priorities with the people involved before committing to a sequence.", "تنسّق الأولويات مع المعنيين قبل الالتزام بترتيب محدد."), traitScore: 2 },
    ],
  },
  {
    id: "q04",
    kind: "practical",
    track: "Data Engineer",
    prompt: localized("A pipeline sends 1,000 records to a database, but only 920 arrive. What is the best first step?", "يرسل خط بيانات ١٬٠٠٠ سجل إلى قاعدة بيانات، لكن يصل ٩٢٠ فقط. ما أفضل خطوة أولى؟"),
    options: [
      { id: "a", label: localized("Rerun the whole batch as an append so the missing rows have another chance to arrive.", "أعيد تشغيل الدفعة كاملة وإضافتها من جديد لزيادة فرصة وصول السجلات الناقصة."), evidence: localized("Your answer retries the whole batch before checking for partial writes or duplicates.", "تعيد إجابتك تشغيل الدفعة كاملة قبل التحقق من الكتابات الجزئية أو التكرارات.") },
      { id: "b", label: localized("Increase how often the pipeline runs so the database catches up sooner.", "أزيد عدد مرات تشغيل خط البيانات كي تلحق قاعدة البيانات بالبيانات أسرع."), evidence: localized("Your answer changes the schedule without first locating where the 80 records went.", "تغيّر إجابتك الجدول الزمني قبل تحديد مصير السجلات الثمانين.") },
      { id: "c", label: localized("Compare source and destination counts for this batch, then inspect run logs and rejected rows.", "أقارن عدد السجلات في المصدر والوجهة لهذه الدفعة، ثم أفحص سجلات التشغيل والصفوف المرفوضة."), evidence: localized("You chose to compare the batch counts and inspect logs before attempting a recovery.", "اخترت مقارنة أعداد الدفعة وفحص السجلات قبل محاولة الاستعادة.") },
      { id: "d", label: localized("Skip the validation step so the next run can finish with fewer checks.", "أتجاوز خطوة التحقق كي ينتهي التشغيل التالي بفحوصات أقل."), evidence: localized("Your answer removes a check without finding the cause of the missing records.", "تزيل إجابتك فحصاً دون تحديد سبب فقدان السجلات.") },
    ],
    correctOption: "c",
  },
  {
    id: "q05",
    kind: "personality",
    trait: "problemSolving",
    prompt: localized("You notice a project result is incorrect just before sharing it. What do you do next?", "لاحظت أن نتيجة مشروع غير صحيحة قبل مشاركتها مباشرة. ماذا تفعل تالياً؟"),
    options: [
      { id: "a", label: localized("Reproduce the issue with the same inputs, compare expected and actual results, and isolate the change.", "أعيد إنتاج المشكلة بالمدخلات نفسها، وأقارن النتيجة المتوقعة والفعلية، وأعزل التغيير المسبب."), evidence: localized("You would reproduce the issue and isolate the cause before changing the result.", "ستعيد إنتاج المشكلة وتعزل سببها قبل تعديل النتيجة."), traitScore: 3 },
      { id: "b", label: localized("Check the last change and test a small correction before sharing again.", "أراجع آخر تغيير وأختبر تصحيحاً صغيراً قبل إعادة المشاركة."), evidence: localized("You would focus on the most recent change and verify a small correction.", "ستركز على آخر تغيير وتتحقق من تصحيح محدود."), traitScore: 2 },
      { id: "c", label: localized("Tell the team, pause sharing, and ask someone to help trace the difference.", "أخبر الفريق وأوقف المشاركة مؤقتاً وأطلب المساعدة في تتبع الاختلاف."), evidence: localized("You would pause the release and involve someone to help trace the issue.", "ستوقف النشر مؤقتاً وتشرك شخصاً للمساعدة في تتبع المشكلة."), traitScore: 2 },
      { id: "d", label: localized("Make the smallest visible change and share quickly, then watch for complaints.", "أجري أصغر تعديل ظاهر وأشارك النتيجة سريعاً، ثم أراقب الملاحظات."), evidence: localized("You favor a fast visible fix, with less time spent confirming the underlying cause.", "تفضّل تصحيحاً سريعاً ظاهراً مع وقت أقل للتحقق من السبب الأساسي."), traitScore: 1 },
    ],
  },
  {
    id: "q06",
    kind: "practical",
    track: "Frontend Developer",
    prompt: localized("On a 360-pixel phone screen, an action button extends beyond the right edge, even though it fits on desktop. Which fix is most appropriate?", "على شاشة هاتف بعرض ٣٦٠ بكسلاً، يتجاوز زر الإجراء الحافة اليمنى رغم ظهوره بشكل صحيح على الحاسوب. ما الحل الأنسب؟"),
    options: [
      { id: "a", label: localized("Keep the fixed width and hide horizontal overflow so the page looks contained.", "أُبقي العرض الثابت وأخفي التمرير الأفقي كي تبدو الصفحة ضمن الحدود."), evidence: localized("Your answer hides the overflow but leaves the button outside the usable layout.", "تخفي إجابتك التجاوز لكنها تُبقي الزر خارج التخطيط القابل للاستخدام.") },
      { id: "b", label: localized("Keep the layout fixed and reduce the button text size until it appears to fit.", "أُبقي التخطيط ثابتاً وأقلل حجم نص الزر حتى يبدو مناسباً."), evidence: localized("Your answer changes the text but does not address the narrow-screen layout constraint.", "تغيّر إجابتك النص لكنها لا تعالج قيد التخطيط على الشاشة الضيقة.") },
      { id: "c", label: localized("Position the button at a fixed left coordinate on every screen size.", "أثبت موضع الزر عند إحداثي يساري محدد في جميع أحجام الشاشات."), evidence: localized("Your answer relies on a fixed position that may fail at other viewport sizes.", "تعتمد إجابتك على موضع ثابت قد لا يناسب أحجام شاشات أخرى.") },
      { id: "d", label: localized("Constrain the container to the viewport, allow items to wrap or shrink, and verify the mobile breakpoint.", "أقيّد الحاوية بعرض الشاشة، وأسمح للعناصر بالالتفاف أو الانكماش، ثم أتحقق من نقطة التوقف للهاتف."), evidence: localized("You chose a responsive layout adjustment and a check at the affected screen size.", "اخترت تعديلاً متجاوباً للتخطيط والتحقق من الحجم المتأثر.") },
    ],
    correctOption: "d",
  },
  {
    id: "q07",
    kind: "personality",
    trait: "adaptability",
    prompt: localized("You need to learn a new tool to complete a task. How do you approach it?", "تحتاج إلى تعلم أداة جديدة لإنجاز مهمة. كيف تتعامل مع ذلك؟"),
    options: [
      { id: "a", label: localized("Follow a short guide, try the smallest useful task, and note what remains unclear.", "أتبع دليلاً قصيراً، وأجرب أصغر مهمة مفيدة، وأسجل ما بقي غير واضح."), evidence: localized("You combine guided learning with a small hands-on experiment.", "تجمع بين التعلم الموجّه وتجربة عملية صغيرة."), traitScore: 3 },
      { id: "b", label: localized("Watch a complete introduction, then recreate one example on your own.", "أشاهد مقدمة كاملة، ثم أعيد تنفيذ مثال بنفسي."), evidence: localized("You prefer a structured introduction followed by independent practice.", "تفضّل مقدمة منظمة يتبعها تدريب مستقل."), traitScore: 2 },
      { id: "c", label: localized("Explore the tool directly and ask a focused question when you hit a blocker.", "أستكشف الأداة مباشرة وأسأل سؤالاً محدداً عند مواجهة عائق."), evidence: localized("You learn by exploring and seek help when a specific blocker appears.", "تتعلم بالاستكشاف وتطلب المساعدة عند ظهور عائق محدد."), traitScore: 2 },
      { id: "d", label: localized("Wait until someone can show you the full workflow before trying it.", "أنتظر حتى يشرح لي أحدهم سير العمل كاملاً قبل التجربة."), evidence: localized("You prefer a complete walkthrough before beginning hands-on work.", "تفضّل شرحاً كاملاً قبل بدء العمل العملي."), traitScore: 1 },
    ],
  },
  {
    id: "q08",
    kind: "practical",
    track: "UI/UX Designer",
    prompt: localized("Many people leave a registration form that has ten unclear fields. What is the best improvement to investigate first?", "يغادر كثير من الأشخاص نموذج تسجيل يحتوي على عشرة حقول غير واضحة. ما أفضل تحسين للتحقق منه أولاً؟"),
    options: [
      { id: "a", label: localized("Make every field required so people cannot skip any information.", "أجعل كل الحقول إلزامية كي لا يتجاوز المستخدمون أي معلومة."), evidence: localized("Your answer adds friction before checking which information is actually needed.", "تضيف إجابتك عائقاً قبل التحقق من المعلومات المطلوبة فعلاً.") },
      { id: "b", label: localized("Add a long help paragraph beside every field without changing the form.", "أضيف فقرة مساعدة طويلة بجانب كل حقل دون تغيير النموذج."), evidence: localized("Your answer adds more reading but does not test whether the fields are necessary or clear.", "تضيف إجابتك مزيداً من القراءة دون اختبار ضرورة الحقول أو وضوحها.") },
      { id: "c", label: localized("Remove all validation and stop tracking where people leave the flow.", "أزيل جميع عمليات التحقق وأتوقف عن تتبع موضع مغادرة الأشخاص للتدفق."), evidence: localized("Your answer removes useful checks and evidence without clarifying the experience.", "تزيل إجابتك فحوصات وأدلة مفيدة دون توضيح التجربة.") },
      { id: "d", label: localized("Review where people drop off, ask a few users what is confusing, then simplify optional fields and labels.", "أراجع مواضع الانقطاع، وأسأل بعض المستخدمين عمّا يربكهم، ثم أبسّط الحقول الاختيارية والتسميات."), evidence: localized("You chose to use drop-off evidence and user feedback to simplify the form.", "اخترت استخدام بيانات الانقطاع وملاحظات المستخدمين لتبسيط النموذج.") },
    ],
    correctOption: "d",
  },
  {
    id: "q09",
    kind: "personality",
    trait: "teamwork",
    prompt: localized("Your team disagrees about the best solution. What is the most useful next step?", "يختلف فريقك حول أفضل حل. ما الخطوة التالية الأكثر فائدة؟"),
    options: [
      { id: "a", label: localized("Restate the shared goal and compare the options against agreed criteria.", "أعيد توضيح الهدف المشترك وأقارن الخيارات وفق معايير متفق عليها."), evidence: localized("You bring the discussion back to a shared goal and common decision criteria.", "تعيد النقاش إلى هدف مشترك ومعايير قرار واضحة."), traitScore: 3 },
      { id: "b", label: localized("Ask each person for evidence, then summarize where the views agree and differ.", "أطلب من كل شخص عرض أدلته، ثم ألخص نقاط الاتفاق والاختلاف."), evidence: localized("You make room for each perspective and synthesize the evidence.", "تفسح المجال لكل وجهة نظر وتجمع الأدلة في خلاصة."), traitScore: 3 },
      { id: "c", label: localized("Build a small version of each idea and compare the results together.", "أبني نسخة صغيرة من كل فكرة وأقارن النتائج مع الفريق."), evidence: localized("You turn disagreement into a small shared experiment.", "تحوّل الاختلاف إلى تجربة مشتركة صغيرة."), traitScore: 2 },
      { id: "d", label: localized("Go with the most senior person's suggestion so work can continue.", "أعتمد اقتراح الشخص الأعلى خبرة كي يستمر العمل."), evidence: localized("You prioritize forward movement by deferring to the most senior voice.", "تعطي الأولوية لاستمرار العمل عبر اتباع رأي الأكثر خبرة."), traitScore: 1 },
    ],
  },
  {
    id: "q10",
    kind: "practical",
    track: "Backend Developer",
    prompt: localized("An API returns a server error when an optional phone number is not provided. What is the most appropriate fix?", "تعيد واجهة API خطأً خادمياً عند عدم إرسال رقم هاتف اختياري. ما الإصلاح الأنسب؟"),
    options: [
      { id: "a", label: localized("Validate the phone as optional, omit it when absent, ensure storage allows that case, and test both paths.", "أتحقق من أن الهاتف اختياري، وأتجاوزه عند غيابه، وأتأكد من أن التخزين يسمح بذلك، ثم أختبر الحالتين."), evidence: localized("You considered input validation, the database behavior, and tests for both present and missing values.", "أخذت في الحسبان التحقق من المدخلات وسلوك قاعدة البيانات واختبار وجود القيمة وغيابها."),
      },
      { id: "b", label: localized("Fill in a made-up phone number so every database row has a value.", "أضع رقماً افتراضياً كي يحتوي كل صف في قاعدة البيانات على قيمة."), evidence: localized("Your answer stores a value that the user never supplied.", "تخزن إجابتك قيمة لم يقدمها المستخدم."),
      },
      { id: "c", label: localized("Catch every error and return success even if the record was not saved.", "ألتقط كل الأخطاء وأعيد نجاحاً حتى إن لم يُحفظ السجل."), evidence: localized("Your answer could report success even when the database write failed.", "قد تعلن إجابتك النجاح رغم فشل الكتابة في قاعدة البيانات."),
      },
      { id: "d", label: localized("Make the phone required in the interface but leave the server unchanged.", "أجعل الهاتف إلزامياً في الواجهة وأترك الخادم دون تغيير."), evidence: localized("Your answer changes the interface but leaves server-side validation and storage inconsistent.", "تغيّر إجابتك الواجهة وتترك التحقق والتخزين على الخادم غير متسقين."),
      },
    ],
    correctOption: "a",
  },
  {
    id: "q11",
    kind: "personality",
    trait: "logic",
    prompt: localized("A problem has several possible causes and you do not know where to start. What is your first step?", "للمشكلة أسباب محتملة متعددة ولا تعرف من أين تبدأ. ما خطوتك الأولى؟"),
    options: [
      { id: "a", label: localized("List what is known, what is unknown, and the constraints, then test one hypothesis.", "أدوّن ما هو معروف وما هو مجهول والقيود، ثم أختبر فرضية واحدة."), evidence: localized("You separate known facts from assumptions and test one hypothesis at a time.", "تفصل بين الحقائق والافتراضات وتختبر فرضية واحدة في كل مرة."), traitScore: 3 },
      { id: "b", label: localized("Map the parts and dependencies, then trace one example through them.", "أرسم الأجزاء والاعتماديات، ثم أتتبع مثالاً واحداً عبرها."), evidence: localized("You model how the parts connect and trace a concrete example.", "تصمم ترابط الأجزاء وتتبع مثالاً ملموساً."), traitScore: 3 },
      { id: "c", label: localized("Write down likely causes and eliminate them using evidence.", "أكتب الأسباب المحتملة وأستبعدها بالاستناد إلى الأدلة."), evidence: localized("You compare candidate causes and use evidence to narrow them down.", "تقارن الأسباب المحتملة وتستخدم الأدلة لتضييق الاحتمالات."), traitScore: 2 },
      { id: "d", label: localized("Search for a similar problem and try its most popular fix first.", "أبحث عن مشكلة مشابهة وأجرب حلها الأكثر شيوعاً أولاً."), evidence: localized("You use a familiar example as a starting point before checking how well it fits.", "تستخدم مثالاً مألوفاً كنقطة بداية قبل التحقق من مدى ملاءمته."), traitScore: 1 },
    ],
  },
  {
    id: "q12",
    kind: "personality",
    prompt: localized("Which kind of activity would you most enjoy trying?", "أي نوع من الأنشطة تود تجربته أكثر؟"),
    options: [
      { id: "a", label: localized("Explore a small dataset and explain a pattern you discover.", "استكشاف مجموعة بيانات صغيرة وشرح نمط تكتشفه."), evidence: localized("You picked exploring data and explaining what it reveals.", "اخترت استكشاف البيانات وشرح ما تكشفه."), preferenceScores: { "Data Analyst": 1 } },
      { id: "b", label: localized("Build a page that feels clear, useful, and responsive on a phone.", "بناء صفحة واضحة ومفيدة ومتجاوبة على الهاتف."), evidence: localized("You picked building a responsive interface people can use.", "اخترت بناء واجهة متجاوبة يستطيع الناس استخدامها."), preferenceScores: { "Frontend Developer": 1 } },
      { id: "c", label: localized("Improve a form or user journey after hearing where people get stuck.", "تحسين نموذج أو رحلة مستخدم بعد معرفة مواضع تعثر الأشخاص."), evidence: localized("You picked improving an experience based on user feedback.", "اخترت تحسين تجربة بناءً على ملاحظات المستخدمين."), preferenceScores: { "UI/UX Designer": 1 } },
      { id: "d", label: localized("Connect data or services so information moves and works reliably.", "ربط البيانات أو الخدمات كي تنتقل المعلومات وتعمل بموثوقية."), evidence: localized("You picked connecting services and making information flow reliably.", "اخترت ربط الخدمات وجعل تدفق المعلومات موثوقاً."), preferenceScores: { "Data Engineer": 0.5, "Backend Developer": 0.5 } },
    ],
  },
]

const profiles: CareerProfile[] = [
  {
    role: "Data Analyst",
    title: localized("Data Analyst", "محلل بيانات"),
    reality: localized("Explore datasets, check whether the numbers are trustworthy, and explain findings that help people make decisions.", "استكشف مجموعات البيانات، وتحقق من موثوقية الأرقام، واشرح النتائج التي تساعد الآخرين على اتخاذ القرار."),
    learningCurve: localized("A practical starting point with a gradual path into analysis tools and statistics.", "بداية عملية مع تدرج نحو أدوات التحليل والإحصاء."),
    skills: [localized("Data quality", "جودة البيانات"), localized("SQL", "SQL"), localized("Visualization", "تصور البيانات")],
    traitWeights: { analytical: 0.28, detail: 0.24, problemSolving: 0.12, adaptability: 0.06, teamwork: 0.08, logic: 0.22 },
  },
  {
    role: "Data Engineer",
    title: localized("Data Engineer", "مهندس بيانات"),
    reality: localized("Build and maintain dependable data pipelines that move, validate, and organize information for other teams.", "ابنِ خطوط بيانات موثوقة وصُنها لنقل المعلومات والتحقق منها وتنظيمها للفرق الأخرى."),
    learningCurve: localized("A structured path that grows from data fundamentals into pipeline and storage concepts.", "مسار منظم يبدأ بأساسيات البيانات ويتدرج إلى مفاهيم خطوط البيانات والتخزين."),
    skills: [localized("Pipelines", "خطوط البيانات"), localized("Data modeling", "نمذجة البيانات"), localized("Reliability", "الموثوقية")],
    traitWeights: { analytical: 0.15, detail: 0.25, problemSolving: 0.15, adaptability: 0.15, teamwork: 0.05, logic: 0.25 },
  },
  {
    role: "Frontend Developer",
    title: localized("Frontend Developer", "مطور واجهات أمامية"),
    reality: localized("Build the interfaces people use, make them work across screen sizes, and connect the experience to application behavior.", "ابنِ الواجهات التي يستخدمها الناس، واجعلها تعمل على أحجام الشاشات المختلفة، واربط التجربة بسلوك التطبيق."),
    learningCurve: localized("Learn by building visible projects, then deepen layout, accessibility, and application behavior.", "تعلّم عبر بناء مشاريع مرئية، ثم تعمق في التخطيط وإمكانية الوصول وسلوك التطبيقات."),
    skills: [localized("HTML and CSS", "HTML وCSS"), localized("JavaScript", "JavaScript"), localized("Responsive UI", "واجهات متجاوبة")],
    traitWeights: { analytical: 0.1, detail: 0.1, problemSolving: 0.25, adaptability: 0.25, teamwork: 0.15, logic: 0.15 },
  },
  {
    role: "UI/UX Designer",
    title: localized("UI/UX Designer", "مصمم واجهات وتجربة مستخدم"),
    reality: localized("Understand user needs, shape clear flows, and test interface ideas so products are easier to use.", "افهم احتياجات المستخدمين، وصمم تدفقات واضحة، واختبر أفكار الواجهة لتسهيل استخدام المنتجات."),
    learningCurve: localized("Start with observation and simple prototypes, then grow into research and interaction design.", "ابدأ بالملاحظة والنماذج الأولية البسيطة، ثم توسع نحو البحث وتصميم التفاعل."),
    skills: [localized("User flows", "تدفقات المستخدم"), localized("Prototyping", "النماذج الأولية"), localized("Usability", "سهولة الاستخدام")],
    traitWeights: { analytical: 0.1, detail: 0.15, problemSolving: 0.1, adaptability: 0.2, teamwork: 0.3, logic: 0.15 },
  },
  {
    role: "Backend Developer",
    title: localized("Backend Developer", "مطور خلفية"),
    reality: localized("Build APIs and server-side logic, validate information, and make applications reliable behind the scenes.", "ابنِ واجهات API ومنطق الخادم، وتحقق من المعلومات، واجعل التطبيقات موثوقة في الخلفية."),
    learningCurve: localized("Build from programming and web fundamentals into databases, API design, and testing.", "ابدأ بأساسيات البرمجة والويب، ثم انتقل إلى قواعد البيانات وتصميم API والاختبار."),
    skills: [localized("APIs", "واجهات API"), localized("Validation", "التحقق من البيانات"), localized("Databases", "قواعد البيانات")],
    traitWeights: { analytical: 0.15, detail: 0.15, problemSolving: 0.25, adaptability: 0.1, teamwork: 0.1, logic: 0.25 },
  },
]

function validateQuestionBank() {
  const personalityCount = questions.filter((question) => question.kind === "personality").length
  const practicalQuestions = questions.filter((question) => question.kind === "practical")
  const roles = profiles.map((profile) => profile.role)
  const hasOnePracticalPerTrack = roles.every((role) => practicalQuestions.filter((question) => question.track === role).length === 1)
  const everyQuestionHasFourOptions = questions.every((question) => question.options.length === 4)
  const everyPracticalHasAnswer = practicalQuestions.every((question) => question.correctOption && question.track)

  if (questions.length !== 12 || personalityCount !== 7 || practicalQuestions.length !== 5 || !hasOnePracticalPerTrack || !everyQuestionHasFourOptions || !everyPracticalHasAnswer) {
    throw new Error("Career discovery assessment definition is invalid")
  }
}

validateQuestionBank()

export function getCareerDiscoveryQuestions(): DiscoveryQuestion[] {
  return questions.map(({ id, kind, prompt, options, table }) => ({
    id,
    kind,
    prompt,
    options: options.map(({ id: optionId, label }) => ({ id: optionId, label })),
    ...(table ? { table } : {}),
  }))
}

export function isValidCareerDiscoveryAnswer(questionId: string, optionId: string): boolean {
  return questions.some((question) => question.id === questionId && question.options.some((option) => option.id === optionId))
}

export function getCareerDiscoveryQuestionIds(): string[] {
  return questions.map((question) => question.id)
}

export function evaluateCareerDiscovery(answers: Record<string, string>): CareerDiscoveryResult {
  const traitScores: Partial<Record<Trait, number>> = {}
  let preferenceOption: InternalOption | undefined

  for (const question of questions) {
    const selectedOption = question.options.find((option) => option.id === answers[question.id])
    if (question.trait && selectedOption?.traitScore !== undefined) traitScores[question.trait] = selectedOption.traitScore
    if (question.id === "q12") preferenceOption = selectedOption
  }

  const recommendations: CareerRecommendation[] = profiles.map((profile) => {
    const behavioralScore = Math.round(Object.entries(profile.traitWeights).reduce((total, [trait, weight]) => {
      return total + (weight * ((traitScores[trait as Trait] ?? 0) / 3) * 100)
    }, 0))
    const practicalQuestion = questions.find((question) => question.kind === "practical" && question.track === profile.role)
    const practicalAnswer = practicalQuestion?.options.find((option) => option.id === answers[practicalQuestion.id])
    const practicalCorrect = Boolean(practicalQuestion?.correctOption && practicalAnswer?.id === practicalQuestion.correctOption)
    const practicalScore = practicalCorrect ? 100 : 0
    const preferenceScore = Math.round((preferenceOption?.preferenceScores?.[profile.role] ?? 0) * 100)
    const score = Math.round(
      (practicalScore * CAREER_DISCOVERY_WEIGHTS.practical
        + behavioralScore * CAREER_DISCOVERY_WEIGHTS.thinking
        + preferenceScore * CAREER_DISCOVERY_WEIGHTS.preference) / 100,
    )

    const strongestTrait = Object.entries(profile.traitWeights)
      .sort((first, second) => ((traitScores[second[0] as Trait] ?? 0) * second[1]) - ((traitScores[first[0] as Trait] ?? 0) * first[1]))[0]?.[0] as Trait | undefined
    const strongestTraitQuestion = strongestTrait ? questions.find((question) => question.trait === strongestTrait) : undefined
    const strongestTraitOption = strongestTraitQuestion?.options.find((option) => option.id === answers[strongestTraitQuestion.id])

    return {
      role: profile.role,
      title: profile.title,
      score,
      behavioralScore,
      practicalScore,
      preferenceScore,
      practicalCorrect,
      evidence: {
        thinking: strongestTraitOption?.evidence ?? localized("Your responses show a developing problem-solving approach.", "تشير إجاباتك إلى أسلوب آخذ في التطور لحل المشكلات."),
        practical: practicalAnswer?.evidence ?? localized("Your practical response provides a starting point for further practice.", "توفر إجابتك العملية نقطة بداية لمزيد من التدريب."),
        preference: preferenceOption?.preferenceScores?.[profile.role] ? preferenceOption.evidence : null,
      },
      careerReality: profile.reality,
      learningCurve: profile.learningCurve,
      skills: profile.skills,
    }
  }).sort((first, second) => second.score - first.score || second.practicalScore - first.practicalScore || second.behavioralScore - first.behavioralScore)

  return {
    version: CAREER_DISCOVERY_VERSION,
    status: "completed",
    completedAt: new Date().toISOString(),
    totalQuestions: 12,
    counts: { personality: 7, practical: 5 },
    scoreWeights: CAREER_DISCOVERY_WEIGHTS,
    answers: { ...answers },
    recommendations,
  }
}

