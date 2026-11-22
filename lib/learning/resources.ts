export const CAREER_ROLES = [
  "Data Engineer",
  "Data Analyst",
  "Backend Developer",
  "AI / ML Engineer",
  "Cybersecurity Analyst",
] as const

export type CareerRole = (typeof CAREER_ROLES)[number]
export type AppLanguage = "en" | "ar"

export type LearningResource = {
  id: string
  role: CareerRole
  provider: string
  minutes: number
  premium: boolean
  url: string
  title: Record<AppLanguage, string>
  description: Record<AppLanguage, string>
}

export const LEARNING_RESOURCES: LearningResource[] = [
  {
    id: "python-foundations",
    role: "Data Engineer",
    provider: "Python.org",
    minutes: 35,
    premium: false,
    url: "https://docs.python.org/3/tutorial/",
    title: { en: "Python tutorial", ar: "دروس Python" },
    description: { en: "Build a practical foundation in Python syntax, data structures, and functions.", ar: "أسّس معرفتك العملية بصياغة Python وهياكل البيانات والدوال." },
  },
  {
    id: "postgresql-basics",
    role: "Data Engineer",
    provider: "PostgreSQL",
    minutes: 30,
    premium: false,
    url: "https://www.postgresql.org/docs/current/tutorial.html",
    title: { en: "PostgreSQL tutorial", ar: "دروس PostgreSQL" },
    description: { en: "Practice querying and shaping relational data with SQL.", ar: "تدرّب على الاستعلام عن البيانات العلائقية وتنظيمها باستخدام SQL." },
  },
  {
    id: "airflow-pipelines",
    role: "Data Engineer",
    provider: "Apache Airflow",
    minutes: 50,
    premium: true,
    url: "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/",
    title: { en: "Orchestrate a data pipeline", ar: "تنسيق خط بيانات" },
    description: { en: "Explore DAGs, tasks, and reliable workflow orchestration.", ar: "تعرّف على DAGs والمهام وتنسيق تدفقات العمل الموثوقة." },
  },
  {
    id: "sqlbolt-queries",
    role: "Data Analyst",
    provider: "SQLBolt",
    minutes: 25,
    premium: false,
    url: "https://sqlbolt.com/",
    title: { en: "Interactive SQL lessons", ar: "دروس SQL تفاعلية" },
    description: { en: "Learn core SQL by querying small, interactive datasets.", ar: "تعلّم أساسيات SQL عبر الاستعلام عن مجموعات بيانات تفاعلية صغيرة." },
  },
  {
    id: "pandas-analysis",
    role: "Data Analyst",
    provider: "pandas",
    minutes: 40,
    premium: false,
    url: "https://pandas.pydata.org/docs/user_guide/",
    title: { en: "Analyze data with pandas", ar: "تحليل البيانات باستخدام pandas" },
    description: { en: "Work with tabular data, missing values, and grouped summaries.", ar: "تعامل مع البيانات الجدولية والقيم المفقودة والملخصات المجمّعة." },
  },
  {
    id: "tableau-visualization",
    role: "Data Analyst",
    provider: "Tableau",
    minutes: 45,
    premium: true,
    url: "https://www.tableau.com/learn/training",
    title: { en: "Build a clear data story", ar: "أنشئ قصة بيانات واضحة" },
    description: { en: "Practice turning analysis into visual explanations and dashboards.", ar: "تدرّب على تحويل التحليل إلى لوحات معلومات وشرح بصري." },
  },
  {
    id: "nodejs-learning",
    role: "Backend Developer",
    provider: "Node.js",
    minutes: 35,
    premium: false,
    url: "https://nodejs.org/en/learn",
    title: { en: "Node.js learning guides", ar: "أدلة تعلّم Node.js" },
    description: { en: "Explore the runtime, asynchronous code, and server-side fundamentals.", ar: "استكشف بيئة التشغيل والبرمجة غير المتزامنة وأساسيات الخادم." },
  },
  {
    id: "http-fundamentals",
    role: "Backend Developer",
    provider: "MDN Web Docs",
    minutes: 25,
    premium: false,
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview",
    title: { en: "Understand HTTP", ar: "افهم HTTP" },
    description: { en: "Learn how requests, responses, methods, and status codes fit together.", ar: "تعرّف على ترابط الطلبات والاستجابات والطرق ورموز الحالة." },
  },
  {
    id: "docker-basics",
    role: "Backend Developer",
    provider: "Docker",
    minutes: 45,
    premium: true,
    url: "https://docs.docker.com/get-started/",
    title: { en: "Containerize a service", ar: "أنشئ حاوية لخدمة" },
    description: { en: "Learn the basics of images, containers, and repeatable environments.", ar: "تعلّم أساسيات الصور والحاويات وبيئات التطوير القابلة للتكرار." },
  },
  {
    id: "python-ml-foundations",
    role: "AI / ML Engineer",
    provider: "Python.org",
    minutes: 35,
    premium: false,
    url: "https://docs.python.org/3/tutorial/",
    title: { en: "Python for machine learning", ar: "Python لتعلّم الآلة" },
    description: { en: "Review the language fundamentals used throughout the ML ecosystem.", ar: "راجع أساسيات اللغة المستخدمة في منظومة تعلّم الآلة." },
  },
  {
    id: "scikit-learn-models",
    role: "AI / ML Engineer",
    provider: "scikit-learn",
    minutes: 40,
    premium: false,
    url: "https://scikit-learn.org/stable/tutorial/index.html",
    title: { en: "Your first ML workflow", ar: "أول تدفق عمل لتعلّم الآلة" },
    description: { en: "Practice preprocessing, fitting, and evaluating a small model.", ar: "تدرّب على تجهيز البيانات وملاءمة نموذج صغير وتقييمه." },
  },
  {
    id: "hugging-face-course",
    role: "AI / ML Engineer",
    provider: "Hugging Face",
    minutes: 55,
    premium: true,
    url: "https://huggingface.co/learn",
    title: { en: "Explore modern language models", ar: "استكشف نماذج اللغة الحديثة" },
    description: { en: "Follow guided material on transformers, datasets, and model use.", ar: "اتبع مواداً تعليمية حول Transformers ومجموعات البيانات واستخدام النماذج." },
  },
  {
    id: "owasp-top-ten",
    role: "Cybersecurity Analyst",
    provider: "OWASP",
    minutes: 30,
    premium: false,
    url: "https://owasp.org/www-project-top-ten/",
    title: { en: "Web security foundations", ar: "أساسيات أمن الويب" },
    description: { en: "Learn common web application risks and practical defensive mitigations.", ar: "تعرّف على مخاطر تطبيقات الويب الشائعة ووسائل الحدّ منها دفاعياً." },
  },
  {
    id: "portswigger-academy",
    role: "Cybersecurity Analyst",
    provider: "PortSwigger Academy",
    minutes: 45,
    premium: false,
    url: "https://portswigger.net/web-security",
    title: { en: "Practice in security labs", ar: "تدرّب في مختبرات الأمن" },
    description: { en: "Use authorized learning labs to understand web security concepts safely.", ar: "استخدم مختبرات تعليمية مصرّحاً بها لفهم مفاهيم أمن الويب بأمان." },
  },
  {
    id: "nist-framework",
    role: "Cybersecurity Analyst",
    provider: "NIST",
    minutes: 40,
    premium: true,
    url: "https://www.nist.gov/cyberframework",
    title: { en: "Map security controls to risk", ar: "اربط الضوابط الأمنية بالمخاطر" },
    description: { en: "Explore a practical framework for managing and communicating cyber risk.", ar: "استكشف إطاراً عملياً لإدارة المخاطر السيبرانية والتواصل بشأنها." },
  },
]

export const RESOURCE_BY_ID = new Map(LEARNING_RESOURCES.map((resource) => [resource.id, resource]))
