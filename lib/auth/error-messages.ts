type AuthLocale = "en" | "ar"
type AuthFlow = "login" | "signup" | "forgot"

type AuthErrorShape = {
  code?: unknown
  message?: unknown
  status?: unknown
}

const messages = {
  en: {
    credentials: "That email and password don’t match. Check them and try again.",
    duplicate: "An account with this email already exists. Sign in instead, or use another email.",
    email: "Enter a valid email address and try again.",
    password: "Choose a stronger password with at least 8 characters.",
    verify: "Verify your email before signing in.",
    rateLimit: "Too many attempts. Wait a moment, then try again.",
    fields: "Check the required fields and try again.",
    profile: "Your account is ready, but your learning profile could not be loaded. Try again; if it continues, contact support.",
    reset: "We couldn’t process the password reset. If the email is registered, request a new code and try again.",
    service: "The account service is temporarily unavailable. Try again shortly; contact support if the problem continues.",
  },
  ar: {
    credentials: "البريد الإلكتروني وكلمة المرور غير متطابقين. تحقّق منهما ثم حاول مجدداً.",
    duplicate: "يوجد حساب بهذا البريد الإلكتروني بالفعل. سجّل الدخول أو استخدم بريداً آخر.",
    email: "أدخل عنوان بريد إلكتروني صالحاً ثم حاول مجدداً.",
    password: "اختر كلمة مرور أقوى تتكوّن من ٨ أحرف على الأقل.",
    verify: "تحقّق من بريدك الإلكتروني قبل تسجيل الدخول.",
    rateLimit: "تجاوزت عدد المحاولات المسموح. انتظر قليلاً ثم حاول مجدداً.",
    fields: "تحقّق من الحقول المطلوبة ثم حاول مجدداً.",
    profile: "حسابك جاهز، لكن تعذّر تحميل ملفك التعليمي. حاول مجدداً، وإذا استمرت المشكلة فتواصل مع الدعم.",
    reset: "تعذّرت معالجة إعادة تعيين كلمة المرور. إذا كان البريد مسجلاً، اطلب رمزاً جديداً ثم حاول مجدداً.",
    service: "خدمة الحساب غير متاحة مؤقتاً. حاول بعد قليل، وتواصل مع الدعم إذا استمرت المشكلة.",
  },
} as const

export function getAuthErrorField(error: unknown, flow: AuthFlow): "name" | "email" | "password" | undefined {
  if (flow === "forgot") return undefined
  const shape = error !== null && typeof error === "object" ? error as AuthErrorShape : undefined
  const code = typeof shape?.code === "string" ? shape.code.toLowerCase() : ""
  const message = typeof shape?.message === "string" ? shape.message.toLowerCase() : ""

  if (code.includes("email") || code.includes("already_exists") || shape?.status === 409 || message.includes("already exists") || message.includes("use another email")) return "email"
  if (code.includes("password") || code.includes("invalid_credentials") || code.includes("user_not_found") || shape?.status === 401 || message.includes("invalid credentials") || message.includes("password don’t match") || message.includes("password don't match")) return "password"
  if (code.includes("name")) return "name"
  return undefined
}

export function getAuthErrorMessage(error: unknown, locale: AuthLocale, flow: AuthFlow) {
  const copy = messages[locale]
  const shape = error !== null && typeof error === "object" ? error as AuthErrorShape : undefined
  const code = typeof shape?.code === "string" ? shape.code.toLowerCase() : ""
  const message = typeof shape?.message === "string" ? shape.message.toLowerCase() : ""
  const status = typeof shape?.status === "number" ? shape.status : undefined
  const isProfileFailure = error instanceof Error && error.message === "profile_setup_failed"

  if (isProfileFailure) return copy.profile
  if (code.includes("rate_limit") || code === "too_many_requests" || status === 429) return copy.rateLimit
  if (flow === "forgot") return copy.reset
  if (flow === "signup" && (code.includes("already_exists") || code === "email_exists" || status === 409 || message.includes("already exists") || message.includes("use another email"))) return copy.duplicate
  if (code === "invalid_credentials" || code === "invalid_email_or_password" || code === "invalid_password" || code === "user_not_found" || status === 401) {
    return flow === "login" ? copy.credentials : copy.fields
  }
  if (code === "email_address_invalid" || code === "invalid_email") return copy.email
  if (code === "weak_password" || code === "password_too_short" || code === "password_too_long") return copy.password
  if (code === "email_not_confirmed" || code === "email_not_verified") return copy.verify
  if (code === "validation_failed" || status === 400 || status === 422) return copy.fields
  return copy.service
}
