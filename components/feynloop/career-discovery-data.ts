export type LocalizedText = { en: string; ar: string }

export type PersonalityQuestion = {
  id: string
  kind: "personality"
  personalityIndex: number
  group: LocalizedText
  prompt: LocalizedText
  options: { en: readonly string[]; ar: readonly string[] }
}

export type PracticalQuestion = {
  id: string
  kind: "practical"
  trackId: string
  prompt: LocalizedText
  dataTable?: LocalizedText
  options: { en: readonly string[]; ar: readonly string[] }
  answer: number
  skill: LocalizedText
}

export type AssessmentQuestion = PersonalityQuestion | PracticalQuestion

export const PERSONALITY_QUESTIONS: PersonalityQuestion[] = [
  {
    id: "unfamiliar-problem", kind: "personality", personalityIndex: 0,
    group: { en: "Problem solving", ar: "حل المشكلات" },
    prompt: { en: "You are given an unfamiliar problem with no clear instructions. What do you do first?", ar: "واجهت مشكلة غير مألوفة دون تعليمات واضحة. ما أول ما تفعله؟" },
    options: {
      en: ["Gather facts and look for a pattern", "Break it into small steps and test one", "Sketch a few possible approaches", "Map the parts and how they connect"],
      ar: ["أجمع الحقائق وأبحث عن نمط", "أقسمها إلى خطوات صغيرة وأختبر إحداها", "أرسم عدة طرق ممكنة", "أحدد الأجزاء وكيفية ترابطها"],
    },
  },
  {
    id: "priorities", kind: "personality", personalityIndex: 1,
    group: { en: "Planning", ar: "التخطيط" },
    prompt: { en: "Three tasks are due today. How do you decide what to do first?", ar: "لديك ثلاث مهام موعدها اليوم. كيف تقرر أيها تبدأ بها؟" },
    options: {
      en: ["Compare urgency and likely impact", "Check which task blocks the others", "Ask the people affected what they need first", "Make a short checklist and track each task"],
      ar: ["أقارن بين الاستعجال والأثر المتوقع", "أتحقق من المهمة التي تعطل المهام الأخرى", "أسأل المتأثرين عما يحتاجونه أولاً", "أعد قائمة قصيرة وأتابع كل مهمة"],
    },
  },
  {
    id: "unexpected-results", kind: "personality", personalityIndex: 2,
    group: { en: "Attention to detail", ar: "الانتباه للتفاصيل" },
    prompt: { en: "A project result looks wrong just before you share it. What is your first response?", ar: "بدت نتيجة مشروعك غير صحيحة قبل مشاركتها بقليل. ما أول تصرف لك؟" },
    options: {
      en: ["Recheck the source information and calculations", "Repeat the steps to find where it changed", "Ask someone to review it from a fresh perspective", "Explain the uncertainty and suggest a safe next step"],
      ar: ["أراجع مصدر المعلومات والحسابات", "أكرر الخطوات لمعرفة أين تغيرت النتيجة", "أطلب من شخص مراجعتها بنظرة جديدة", "أوضح موضع عدم اليقين وأقترح خطوة آمنة"],
    },
  },
  {
    id: "learning-tool", kind: "personality", personalityIndex: 3,
    group: { en: "Adaptability", ar: "المرونة" },
    prompt: { en: "You need to use a new tool to finish a task. How would you get started?", ar: "تحتاج إلى استخدام أداة جديدة لإنجاز مهمة. كيف تبدأ؟" },
    options: {
      en: ["Explore a small example and notice what the output means", "Try a small task, then adjust based on the result", "Look at examples of how people use it", "Understand how it fits with the rest of the system"],
      ar: ["أجرب مثالاً صغيراً وألاحظ معنى النتيجة", "أنفذ مهمة صغيرة ثم أعدّل حسب النتيجة", "أطلع على أمثلة لكيفية استخدامها", "أفهم كيف تتكامل مع بقية النظام"],
    },
  },
  {
    id: "team-disagreement", kind: "personality", personalityIndex: 4,
    group: { en: "Teamwork", ar: "العمل الجماعي" },
    prompt: { en: "Your team disagrees about the best solution. What would you do?", ar: "اختلف فريقك حول الحل الأفضل. ماذا تفعل؟" },
    options: {
      en: ["Compare the available evidence together", "Try a small test that can rule out options", "Listen to each person and clarify the user need", "Draw the trade-offs and dependencies"],
      ar: ["أقارن الأدلة المتاحة مع الفريق", "أجرب اختباراً صغيراً يساعد على استبعاد الخيارات", "أستمع للجميع وأوضح حاجة المستخدم", "أرسم المفاضلات والاعتماديات"],
    },
  },
  {
    id: "complex-start", kind: "personality", personalityIndex: 5,
    group: { en: "Logical thinking", ar: "التفكير المنطقي" },
    prompt: { en: "A complex problem feels overwhelming. What is the most natural first step for you?", ar: "تبدو المشكلة المعقدة مربكة. ما الخطوة الأولى الأقرب إلى طريقتك؟" },
    options: {
      en: ["Separate known facts from assumptions", "Find one small part I can test", "Ask who is affected and what a good outcome means", "Draw the sequence of events and dependencies"],
      ar: ["أفصل الحقائق المعروفة عن الافتراضات", "أحدد جزءاً صغيراً يمكنني اختباره", "أسأل من المتأثر وما النتيجة الجيدة بالنسبة إليه", "أرسم تسلسل الأحداث والاعتماديات"],
    },
  },
  {
    id: "preferred-activity", kind: "personality", personalityIndex: 6,
    group: { en: "Work preferences", ar: "تفضيلات العمل" },
    prompt: { en: "Which activity would you most enjoy doing for an afternoon?", ar: "أي نشاط ستستمتع به أكثر خلال فترة بعد الظهر؟" },
    options: {
      en: ["Find a useful pattern in a small set of information", "Make a process that moves information reliably", "Improve a screen so it works clearly on a phone", "Simplify a user journey or build the logic behind a feature"],
      ar: ["اكتشاف نمط مفيد في مجموعة معلومات صغيرة", "إنشاء عملية تنقل المعلومات بموثوقية", "تحسين شاشة لتعمل بوضوح على الهاتف", "تبسيط رحلة مستخدم أو بناء منطق ميزة"],
    },
  },
]

export const DISCOVERY_TRACKS = [
  {
    id: "Data Analyst", label: { en: "Data Analysis", ar: "تحليل البيانات" },
    short: { en: "Find useful signals in information", ar: "اكتشف الأنماط المفيدة في البيانات" }, color: "blue",
    questions: [{
      prompt: { en: "A shop recorded these daily orders. What is the best next step before calculating the weekly average?", ar: "سجّل متجر الطلبات اليومية التالية. ما أفضل خطوة قبل حساب المتوسط الأسبوعي؟" },
      dataTable: { en: "Day  | Orders\nMon  | 18\nTue  | 20\nWed  | —\nThu  | 19\nFri  | 81", ar: "اليوم | الطلبات\nالاثنين | ١٨\nالثلاثاء | ٢٠\nالأربعاء | —\nالخميس | ١٩\nالجمعة | ٨١" },
      options: { en: ["Check why Wednesday is missing and whether 81 is valid", "Replace the blank with 0 and include 81 without checking", "Delete the whole week because one value is missing", "Copy Tuesday’s value into Wednesday and remove Friday"], ar: ["تحقق من سبب غياب الأربعاء وصحة قيمة ٨١", "استبدل الفراغ بصفر وأدرج ٨١ دون تحقق", "احذف الأسبوع كاملاً لوجود قيمة مفقودة", "انسخ قيمة الثلاثاء للأربعاء واحذف الجمعة"] },
      answer: 0, skill: { en: "Data quality and outlier checks", ar: "جودة البيانات والتحقق من القيم الشاذة" },
    }],
  },
  {
    id: "Data Engineer", label: { en: "Data Engineering", ar: "هندسة البيانات" },
    short: { en: "Move trustworthy data where it is needed", ar: "انقل البيانات الموثوقة إلى حيث تُستخدم" }, color: "violet",
    questions: [{
      prompt: { en: "A nightly pipeline sends 1,000 order records, but only 920 appear in the database. What is the best first investigation?", ar: "يرسل خط بيانات ليلي ١٠٠٠ سجل طلب، لكن ٩٢٠ فقط تظهر في قاعدة البيانات. ما أفضل تحقيق أولي؟" },
      options: { en: ["Compare pipeline logs and record IDs at each stage to find where 80 were lost", "Run the whole pipeline repeatedly and hope the count changes", "Delete the 920 records and start again without checking", "Assume the missing records were not important"], ar: ["قارن السجلات وأرقامها في كل مرحلة لمعرفة أين فُقدت ٨٠ سجلاً", "شغّل الخط كاملاً مراراً وانتظر تغير العدد", "احذف السجلات الـ٩٢٠ وابدأ دون فحص", "افترض أن السجلات المفقودة غير مهمة"] },
      answer: 0, skill: { en: "Pipeline troubleshooting and data integrity", ar: "استكشاف أخطاء التدفق وسلامة البيانات" },
    }],
  },
  {
    id: "Frontend Developer", label: { en: "Frontend Development", ar: "تطوير الواجهات الأمامية" },
    short: { en: "Shape clear, responsive experiences", ar: "صمّم تجارب واضحة ومتجاوبة" }, color: "cyan",
    questions: [{
      prompt: { en: "A form’s Continue button fits on desktop but slips off the right edge of a phone. What is the best fix?", ar: "يظهر زر المتابعة داخل الشاشة على الحاسوب لكنه يخرج من الحافة اليمنى للهاتف. ما أفضل إصلاح؟" },
      options: { en: ["Let the layout shrink, wrap, or stack at narrow widths and check it on mobile", "Give the button a fixed desktop width on every device", "Hide the button on phones", "Move the entire form farther to the right"], ar: ["اسمح للتخطيط بالانكماش أو الالتفاف أو التكدس في الشاشات الضيقة واختبره على الهاتف", "ثبّت عرض الزر المناسب للحاسوب على كل الأجهزة", "أخفِ الزر على الهاتف", "انقل النموذج كله إلى اليمين"] },
      answer: 0, skill: { en: "Responsive layout behavior", ar: "سلوك التخطيط المتجاوب" },
    }],
  },
  {
    id: "UI/UX Designer", label: { en: "UI/UX Design", ar: "تصميم تجربة وواجهة المستخدم" },
    short: { en: "Make products intuitive and inclusive", ar: "اجعل المنتجات بديهية وشاملة" }, color: "rose",
    questions: [{
      prompt: { en: "Many people abandon sign-up because the form has nine unclear fields. What should the team try first?", ar: "يغادر كثير من الأشخاص التسجيل لأن النموذج يحتوي على تسعة حقول غير واضحة. ما أول ما ينبغي للفريق تجربته؟" },
      options: { en: ["Talk to a few users, remove fields not needed to start, and test a shorter form", "Make all nine fields required so nobody skips them", "Add more instructions below every field", "Change the button color without investigating the form"], ar: ["التحدث إلى بعض المستخدمين وإزالة الحقول غير الضرورية للبداية واختبار نموذج أقصر", "جعل الحقول التسعة مطلوبة كي لا يتجاوزها أحد", "إضافة تعليمات أخرى أسفل كل حقل", "تغيير لون الزر دون فحص النموذج"] },
      answer: 0, skill: { en: "User research and flow simplification", ar: "بحث المستخدم وتبسيط الرحلة" },
    }],
  },
  {
    id: "Backend Developer", label: { en: "Backend Development", ar: "تطوير الأنظمة الخلفية" },
    short: { en: "Build the reliable logic behind products", ar: "ابنِ المنطق الموثوق خلف المنتجات" }, color: "amber",
    questions: [{
      prompt: { en: "A profile API returns a server error when an optional phone number is left blank. What is the best fix?", ar: "تعيد واجهة الملف خطأً من الخادم عندما يُترك رقم الهاتف الاختياري فارغاً. ما أفضل إصلاح؟" },
      options: { en: ["Validate the phone as optional and safely store it as empty or null", "Require a phone number for every request without telling users", "Ignore all validation and accept any input", "Return another user’s phone number as a fallback"], ar: ["التحقق من أن الهاتف اختياري وحفظه بأمان كقيمة فارغة أو null", "اشتراط رقم هاتف لكل طلب دون إخبار المستخدم", "تجاهل التحقق وقبول أي إدخال", "إعادة رقم هاتف مستخدم آخر كقيمة بديلة"] },
      answer: 0, skill: { en: "API input validation and safe defaults", ar: "التحقق من مدخلات API والقيم الافتراضية الآمنة" },
    }],
  },
] as const

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  PERSONALITY_QUESTIONS[0],
  { ...DISCOVERY_TRACKS[0].questions[0], id: "data-analysis-scenario", kind: "practical", trackId: DISCOVERY_TRACKS[0].id },
  PERSONALITY_QUESTIONS[1],
  { ...DISCOVERY_TRACKS[1].questions[0], id: "data-engineering-scenario", kind: "practical", trackId: DISCOVERY_TRACKS[1].id },
  PERSONALITY_QUESTIONS[2],
  { ...DISCOVERY_TRACKS[2].questions[0], id: "frontend-scenario", kind: "practical", trackId: DISCOVERY_TRACKS[2].id },
  PERSONALITY_QUESTIONS[3],
  { ...DISCOVERY_TRACKS[4].questions[0], id: "ux-scenario", kind: "practical", trackId: DISCOVERY_TRACKS[4].id },
  PERSONALITY_QUESTIONS[4],
  { ...DISCOVERY_TRACKS[3].questions[0], id: "backend-scenario", kind: "practical", trackId: DISCOVERY_TRACKS[3].id },
  PERSONALITY_QUESTIONS[5],
  PERSONALITY_QUESTIONS[6],
]

export const PERSONALITY_AFFINITY: Record<string, number[]> = {
  "Data Analyst": [0, 0, 0, 0, 0, 0, 0],
  "Data Engineer": [3, 1, 1, 3, 3, 3, 1],
  "Frontend Developer": [2, 3, 2, 1, 1, 1, 2],
  "Backend Developer": [1, 1, 1, 3, 3, 3, 3],
  "UI/UX Designer": [2, 2, 2, 2, 2, 2, 2],
}

export const CAREER_SCORE_WEIGHTS = { personality: 0.4, practical: 0.6 } as const

export type AssessmentScores = { role: string; personality: number; practical: number; compatibility: number }

export function scoreAssessment(personality: number[], practical: Record<string, number>): AssessmentScores[] {
  return DISCOVERY_TRACKS.map((track) => {
    const affinities = PERSONALITY_AFFINITY[track.id]
    const personalityPoints = personality.reduce((sum, answer, index) => {
      if (answer === undefined || affinities[index] === undefined) return sum
      return sum + (affinities[index] === answer ? 1 : affinities[index] === (answer + 1) % 4 ? 0.5 : 0)
    }, 0)
    const personalityScore = Math.round((personalityPoints / PERSONALITY_QUESTIONS.length) * 100)
    const practicalQuestion = track.questions[0]
    const practicalScore = practical[track.id] === undefined ? 0 : practical[track.id] === practicalQuestion.answer ? 100 : 0
    return {
      role: track.id,
      personality: personalityScore,
      practical: practicalScore,
      compatibility: Math.round(personalityScore * CAREER_SCORE_WEIGHTS.personality + practicalScore * CAREER_SCORE_WEIGHTS.practical),
    }
  }).sort((first, second) => second.compatibility - first.compatibility || second.practical - first.practical || first.role.localeCompare(second.role))
}
