export const DISCOVERY_TRACKS = [
  {
    id: "Data Analyst",
    label: { en: "Data Analysis", ar: "تحليل البيانات" },
    short: { en: "Find useful signals in information", ar: "اكتشف الأنماط المفيدة في البيانات" },
    color: "blue",
    questions: [
      { prompt: { en: "A small list has a blank age value: 21, 24, blank, 25. What is a careful first step?", ar: "تحتوي قائمة صغيرة على قيمة عمر فارغة: ٢١، ٢٤، فارغ، ٢٥. ما الخطوة الأولى الحذرة؟" }, options: { en: ["Check how many values are missing and why", "Replace every blank with 0", "Delete the whole dataset", "Copy the previous row"], ar: ["تحقق من عدد القيم المفقودة وسببها", "استبدل كل قيمة فارغة بصفر", "احذف مجموعة البيانات كاملة", "انسخ الصف السابق"] }, answer: 0, skill: { en: "Data quality", ar: "جودة البيانات" } },
      { prompt: { en: "Weekly orders are 8, 9, 8, and 27. What would you check before reporting a sudden rise?", ar: "عدد الطلبات الأسبوعية هو ٨، ٩، ٨، و٢٧. ما الذي تتحقق منه قبل الإبلاغ عن ارتفاع مفاجئ؟" }, options: { en: ["Whether the last week is complete and comparable", "Whether the chart uses a bright color", "Whether the values are alphabetized", "Whether to remove the last week"], ar: ["هل الأسبوع الأخير مكتمل وقابل للمقارنة", "هل يستخدم الرسم لوناً ساطعاً", "هل القيم مرتبة أبجدياً", "هل نحذف الأسبوع الأخير"] }, answer: 0, skill: { en: "Pattern checking", ar: "التحقق من الأنماط" } },
      { prompt: { en: "You need to compare monthly sales across three stores. Which view makes comparison clearest?", ar: "تريد مقارنة المبيعات الشهرية بين ثلاثة متاجر. أي عرض يوضح المقارنة؟" }, options: { en: ["A bar chart with one bar per store", "A paragraph listing every receipt", "A decorative map without values", "A single total for all stores"], ar: ["رسم أعمدة بعمود لكل متجر", "فقرة تسرد كل إيصال", "خريطة زخرفية بلا قيم", "مجموع واحد لكل المتاجر"] }, answer: 0, skill: { en: "Chart interpretation", ar: "قراءة الرسوم" } },
      { prompt: { en: "Two products sold 40 and 60 units. What is a useful summary for a quick comparison?", ar: "باع منتجان ٤٠ و٦٠ وحدة. ما الملخص المفيد للمقارنة السريعة؟" }, options: { en: ["Show both totals and the difference", "Show only the larger number", "Add the two labels together", "Hide the units sold"], ar: ["اعرض الإجماليين والفرق بينهما", "اعرض العدد الأكبر فقط", "اجمع اسمي المنتجين", "أخفِ عدد الوحدات المباعة"] }, answer: 0, skill: { en: "Decision support", ar: "دعم القرار" } },
    ],
  },
  {
    id: "Data Engineer",
    label: { en: "Data Engineering", ar: "هندسة البيانات" },
    short: { en: "Move trustworthy data where it is needed", ar: "انقل البيانات الموثوقة إلى حيث تُستخدم" },
    color: "violet",
    questions: [
      { prompt: { en: "A daily report needs fresh shop orders. Which sequence is most sensible?", ar: "يحتاج تقرير يومي إلى طلبات المتجر الحديثة. ما التسلسل الأنسب؟" }, options: { en: ["Collect, check, transform, store", "Store, delete, collect, guess", "Chart, collect, email, transform", "Transform, chart, collect, discard"], ar: ["اجمع، تحقّق، حوّل، خزّن", "خزّن، احذف، اجمع، خمّن", "ارسم، اجمع، أرسل، حوّل", "حوّل، ارسم، اجمع، تجاهل"] }, answer: 0, skill: { en: "Pipeline order", ar: "ترتيب خط البيانات" } },
      { prompt: { en: "A source changes only a few rows each day. What is a sensible pipeline improvement?", ar: "لا يتغير من المصدر يومياً سوى عدد قليل من الصفوف. ما التحسين المنطقي؟" }, options: { en: ["Load new or changed rows and retain a safe checkpoint", "Reload everything several times", "Skip validation", "Rename the source each day"], ar: ["حمّل الصفوف الجديدة أو المتغيرة واحتفظ بنقطة تحقق آمنة", "أعد تحميل كل شيء عدة مرات", "تجاوز التحقق", "غيّر اسم المصدر يومياً"] }, answer: 0, skill: { en: "Incremental processing", ar: "المعالجة التدريجية" } },
      { prompt: { en: "Which item is structured data that fits a table naturally?", ar: "أي عنصر يمثل بيانات منظّمة تناسب الجدول؟" }, options: { en: ["Orders with date, item, and quantity columns", "A folder of voice recordings", "A free-form video", "A collection of handwritten notes"], ar: ["طلبات بأعمدة التاريخ والصنف والكمية", "مجلد تسجيلات صوتية", "فيديو غير منظّم", "ملاحظات مكتوبة بخط اليد"] }, answer: 0, skill: { en: "Data formats", ar: "صيغ البيانات" } },
      { prompt: { en: "A pipeline suddenly receives duplicate order IDs. What check is most useful before publishing?", ar: "بدأ خط البيانات يستقبل أرقام طلبات مكررة. ما الفحص الأهم قبل النشر؟" }, options: { en: ["Check key uniqueness and quarantine duplicates", "Sort the rows by color", "Increase the chart size", "Ignore them because totals look similar"], ar: ["تحقق من تفرّد المعرّف واعزل المكرر", "رتّب الصفوف حسب اللون", "كبّر الرسم", "تجاهلها لأن الإجماليات متقاربة"] }, answer: 0, skill: { en: "Data validation", ar: "التحقق من البيانات" } },
    ],
  },
  {
    id: "Frontend Developer",
    label: { en: "Frontend Development", ar: "تطوير الواجهات الأمامية" },
    short: { en: "Shape clear, responsive experiences", ar: "صمّم تجارب واضحة ومتجاوبة" },
    color: "cyan",
    questions: [
      { prompt: { en: "A page has a main heading, then two sections. Which structure best communicates that hierarchy?", ar: "تحتوي الصفحة على عنوان رئيسي ثم قسمين. أي بنية توضّح هذا التسلسل؟" }, options: { en: ["One main heading followed by section headings", "Three equally styled main headings", "Only bold paragraphs", "A heading hidden inside an image"], ar: ["عنوان رئيسي واحد تتبعه عناوين الأقسام", "ثلاثة عناوين رئيسية متساوية", "فقرات عريضة فقط", "عنوان مخفي داخل صورة"] }, answer: 0, skill: { en: "Page structure", ar: "بنية الصفحة" } },
      { prompt: { en: "On a narrow phone, a button slips off the screen. What is the best first fix?", ar: "على هاتف ضيق يخرج زر عن الشاشة. ما أفضل خطوة أولى؟" }, options: { en: ["Let the layout wrap or stack at small widths", "Make the button wider", "Hide the page title", "Set a fixed desktop width"], ar: ["اسمح للعناصر بالالتفاف أو التكدس في الشاشات الصغيرة", "اجعل الزر أعرض", "أخفِ عنوان الصفحة", "ثبّت عرض سطح المكتب"] }, answer: 0, skill: { en: "Responsive layout", ar: "تخطيط متجاوب" } },
      { prompt: { en: "A save button looks clickable but does nothing. Which behavior should you inspect first?", ar: "يبدو زر الحفظ قابلاً للنقر لكنه لا يفعل شيئاً. ما السلوك الذي تفحصه أولاً؟" }, options: { en: ["Whether its click action updates or submits the form", "Whether the page background is blue", "Whether the logo is centered", "Whether the footer has a border"], ar: ["هل يؤدي النقر إلى تحديث الحالة أو إرسال النموذج", "هل خلفية الصفحة زرقاء", "هل الشعار في المنتصف", "هل للتذييل حد"] }, answer: 0, skill: { en: "Interaction logic", ar: "منطق التفاعل" } },
      { prompt: { en: "A product card image is too tall and pushes its title far down. What is a reasonable UI adjustment?", ar: "صورة بطاقة منتج طويلة جداً وتدفع العنوان للأسفل. ما التعديل المناسب؟" }, options: { en: ["Constrain the image area and preserve a consistent crop", "Add more text above the image", "Increase the page width", "Remove the title"], ar: ["حدّد مساحة الصورة وحافظ على قص متناسق", "أضف نصاً فوق الصورة", "زد عرض الصفحة", "احذف العنوان"] }, answer: 0, skill: { en: "Visual debugging", ar: "تصحيح الواجهة بصرياً" } },
    ],
  },
  {
    id: "Backend Developer",
    label: { en: "Backend Development", ar: "تطوير الأنظمة الخلفية" },
    short: { en: "Build the reliable logic behind products", ar: "ابنِ المنطق الموثوق خلف المنتجات" },
    color: "amber",
    questions: [
      { prompt: { en: "A phone app asks a server for a learner’s profile. What is the server’s response?", ar: "يطلب تطبيق هاتف ملف متعلم من الخادم. ما الذي يعيده الخادم؟" }, options: { en: ["The requested profile data or a clear error", "The app’s screen layout file only", "A new request to the phone", "An unrelated learner’s profile"], ar: ["بيانات الملف المطلوبة أو خطأ واضح", "ملف تخطيط شاشة التطبيق فقط", "طلب جديد للهاتف", "ملف متعلم آخر"] }, answer: 0, skill: { en: "Client-server flow", ar: "تدفق العميل والخادم" } },
      { prompt: { en: "A user edits their saved display name. Which database operation fits?", ar: "يعدّل مستخدم اسمه الظاهر المحفوظ. ما عملية قاعدة البيانات المناسبة؟" }, options: { en: ["Update that user’s profile row", "Delete every profile", "Create a duplicate account", "Read an unrelated table"], ar: ["حدّث صف ملف ذلك المستخدم", "احذف كل الملفات", "أنشئ حساباً مكرراً", "اقرأ جدولاً غير مرتبط"] }, answer: 0, skill: { en: "Data operations", ar: "عمليات البيانات" } },
      { prompt: { en: "A profile API is slow when returning thousands of rows. What helps first?", ar: "واجهة ملف بطيئة عند إرجاع آلاف الصفوف. ما الذي يساعد أولاً؟" }, options: { en: ["Add pagination and a sensible result limit", "Return every row twice", "Retry the same request repeatedly", "Remove the response status"], ar: ["أضف صفحات وحداً مناسباً للنتائج", "أعد كل صف مرتين", "كرر الطلب نفسه", "أزل رمز الاستجابة"] }, answer: 0, skill: { en: "API performance", ar: "أداء الواجهة البرمجية" } },
      { prompt: { en: "A request for a profile that does not exist currently crashes. What is a better response?", ar: "يتسبب طلب ملف غير موجود في تعطل الخدمة. ما الاستجابة الأفضل؟" }, options: { en: ["Return a not-found response without exposing other data", "Return another user’s profile", "Pretend the request succeeded", "Restart the whole database"], ar: ["أعد استجابة غير موجود دون كشف بيانات أخرى", "أعد ملف مستخدم آخر", "تظاهر بنجاح الطلب", "أعد تشغيل قاعدة البيانات كاملة"] }, answer: 0, skill: { en: "Error handling", ar: "معالجة الأخطاء" } },
    ],
  },
  {
    id: "UI/UX Designer",
    label: { en: "UI/UX Design", ar: "تصميم تجربة وواجهة المستخدم" },
    short: { en: "Make products intuitive and inclusive", ar: "اجعل المنتجات بديهية وشاملة" },
    color: "rose",
    questions: [
      { prompt: { en: "People cannot find the checkout button. What is the most user-centered next step?", ar: "لا يستطيع الناس العثور على زر إتمام الشراء. ما الخطوة الأكثر تركيزاً على المستخدم؟" }, options: { en: ["Observe a few users and make the next action clearer", "Add more decorative images", "Make every button the same color", "Remove the checkout"], ar: ["راقب بعض المستخدمين واجعل الخطوة التالية أوضح", "أضف صوراً زخرفية", "اجعل كل الأزرار باللون نفسه", "احذف إتمام الشراء"] }, answer: 0, skill: { en: "Usability", ar: "سهولة الاستخدام" } },
      { prompt: { en: "A form reports an error using only a red border. What improvement helps more people?", ar: "يعرض نموذج خطأ بحد أحمر فقط. ما التحسين الذي يساعد مزيداً من الناس؟" }, options: { en: ["Add a clear text message and associate it with the field", "Use a darker red only", "Move the field off screen", "Remove the label"], ar: ["أضف رسالة نصية واضحة واربطها بالحقل", "استخدم أحمر أغمق فقط", "أخفِ الحقل خارج الشاشة", "احذف التسمية"] }, answer: 0, skill: { en: "Accessible feedback", ar: "التغذية الراجعة الميسّرة" } },
      { prompt: { en: "A first-time visitor wants to book a lesson. Which journey removes unnecessary friction?", ar: "يريد زائر جديد حجز درس. أي رحلة تقلل الخطوات غير الضرورية؟" }, options: { en: ["Choose a lesson, see its details, then confirm the booking", "Open account settings, then return to the home page", "Ask for payment before showing lesson details", "Show unrelated offers before every step"], ar: ["اختر درساً، اعرض تفاصيله، ثم أكّد الحجز", "افتح إعدادات الحساب ثم عد للرئيسية", "اطلب الدفع قبل عرض التفاصيل", "اعرض عروضاً غير مرتبطة في كل خطوة"] }, answer: 0, skill: { en: "User journeys", ar: "رحلة المستخدم" } },
      { prompt: { en: "Users often miss a destructive delete action beside Save. What is a safer design?", ar: "غالباً ما يضغط المستخدمون حذف بالخطأ قرب زر الحفظ. ما التصميم الأكثر أماناً؟" }, options: { en: ["Separate it visually and ask for confirmation", "Make Delete larger than Save", "Place both actions closer together", "Remove the Save label"], ar: ["افصله بصرياً واطلب تأكيداً", "اجعل الحذف أكبر من الحفظ", "قرّب الإجراءين أكثر", "احذف تسمية الحفظ"] }, answer: 0, skill: { en: "Interaction design", ar: "تصميم التفاعل" } },
    ],
  },
] as const

export const PERSONALITY_CHOICES = [
  { en: ["Finding patterns in information", "Building tools and systems", "Making interfaces clear and welcoming", "Understanding people and their needs"], ar: ["اكتشاف الأنماط في المعلومات", "بناء الأدوات والأنظمة", "جعل الواجهات واضحة ومرحّبة", "فهم الناس واحتياجاتهم"] },
  { en: ["Investigate evidence carefully", "Try a small solution and learn", "Sketch a few possible experiences", "Map how the system parts connect"], ar: ["تحقق من الأدلة بعناية", "جرّب حلاً صغيراً وتعلّم", "ارسم بعض التجارب المحتملة", "ارسم ترابط أجزاء النظام"] },
  { en: ["Quiet focus with datasets", "Building a useful feature", "Refining a visual flow", "Helping a team choose with evidence"], ar: ["تركيز هادئ مع البيانات", "بناء ميزة مفيدة", "تحسين تدفق بصري", "مساعدة فريق على الاختيار بالدليل"] },
  { en: ["Notice trends in a chart", "Find why a process failed", "Spot a confusing screen", "Explain a decision clearly"], ar: ["ملاحظة الأنماط في رسم", "اكتشاف سبب تعطل عملية", "ملاحظة شاشة مربكة", "شرح قرار بوضوح"] },
  { en: ["Summarize what the evidence shows", "Make a dependable process", "Make the next step feel intuitive", "Build a feature that solves a real need"], ar: ["تلخيص ما توضحه الأدلة", "إنشاء عملية موثوقة", "جعل الخطوة التالية بديهية", "بناء ميزة تحل حاجة حقيقية"] },
] as const

export const PERSONALITY_AFFINITY = [
  [0, 0, 0, 1, 2],
  [1, 1, 0, 3, 0],
  [1, 3, 1, 0, 1],
  [1, 1, 2, 0, 1],
  [2, 2, 3, 2, 2],
] as const

export const CAREER_SCORE_WEIGHTS = { personality: 0.4, practical: 0.6 } as const
