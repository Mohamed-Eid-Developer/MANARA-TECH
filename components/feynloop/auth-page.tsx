"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { ArrowLeft, Eye, EyeOff, KeyRound, LoaderCircle, Mail, ShieldCheck } from "lucide-react"
import { authClient } from "@/lib/auth/client"
import { getAuthErrorField, getAuthErrorMessage } from "@/lib/auth/error-messages"

type AuthMode = "login" | "signup" | "forgot"

const labels = {
  en: {
    back: "Back to MANARA TECH", login: "Welcome back", signup: "Create your account", forgot: "Reset your password",
    loginIntro: "Sign in to continue your learning journey.", signupIntro: "Create an account to save your progress and build your career plan.", forgotIntro: "We’ll email you a one-time code to securely reset your password.",
    name: "Full name", email: "Email address", password: "Password", confirm: "One-time code", submitLogin: "Sign in", submitSignup: "Create account", sendCode: "Send reset code", reset: "Reset password",
    forgotLink: "Forgot password?", noAccount: "New to MANARA TECH? Create an account", hasAccount: "Already have an account? Sign in", showPassword: "Show password", hidePassword: "Hide password", passwordHint: "Use at least 8 characters.", codeHint: "Enter the code sent to your email and choose a new password.",
    resetSent: "If an account matches that email, a reset code is on its way.", resetDone: "Your password has been updated. You can now sign in.", sessionError: "Your details were accepted, but we couldn’t start a secure session. Please try signing in again.",
    nameRequired: "Enter your full name (at least 2 characters).", invalidEmail: "Enter a valid email address.", passwordRequired: "Enter your password.", passwordShort: "Use at least 8 characters for your password.", loginSuccess: "You’re signed in. Opening your learning workspace…", signupSuccess: "Your account is ready. Opening your learning workspace…", loadingLogin: "Signing in…", loadingSignup: "Creating account…", loadingReset: "Please wait…", codeRequired: "Enter the one-time code from your email.",
  },
  ar: {
    back: "العودة إلى MANARA TECH", login: "مرحباً بعودتك", signup: "أنشئ حسابك", forgot: "إعادة تعيين كلمة المرور",
    loginIntro: "سجّل الدخول لمتابعة رحلتك التعليمية.", signupIntro: "أنشئ حساباً لحفظ تقدمك وبناء خطتك المهنية.", forgotIntro: "سنرسل رمزاً لمرة واحدة إلى بريدك لإعادة تعيين كلمة المرور بأمان.",
    name: "الاسم الكامل", email: "البريد الإلكتروني", password: "كلمة المرور", confirm: "رمز لمرة واحدة", submitLogin: "تسجيل الدخول", submitSignup: "إنشاء حساب", sendCode: "إرسال رمز الاستعادة", reset: "إعادة تعيين كلمة المرور",
    forgotLink: "هل نسيت كلمة المرور؟", noAccount: "جديد في MANARA TECH؟ أنشئ حساباً", hasAccount: "لديك حساب بالفعل؟ سجّل الدخول", showPassword: "إظهار كلمة المرور", hidePassword: "إخفاء كلمة المرور", passwordHint: "استخدم ٨ أحرف على الأقل.", codeHint: "أدخل الرمز المرسل إلى بريدك واختر كلمة مرور جديدة.",
    resetSent: "إذا كان البريد مرتبطاً بحساب، فسيصلك رمز إعادة التعيين.", resetDone: "تم تحديث كلمة المرور. يمكنك تسجيل الدخول الآن.", sessionError: "تم قبول بياناتك، لكن تعذّر بدء جلسة آمنة. يرجى محاولة تسجيل الدخول مجدداً.",
    nameRequired: "أدخل اسمك الكامل (حرفان على الأقل).", invalidEmail: "أدخل عنوان بريد إلكتروني صالحاً.", passwordRequired: "أدخل كلمة المرور.", passwordShort: "استخدم كلمة مرور من ٨ أحرف على الأقل.", loginSuccess: "تم تسجيل الدخول. جارٍ فتح مساحة التعلّم…", signupSuccess: "حسابك جاهز. جارٍ فتح مساحة التعلّم…", loadingLogin: "جارٍ تسجيل الدخول…", loadingSignup: "جارٍ إنشاء الحساب…", loadingReset: "يرجى الانتظار…", codeRequired: "أدخل الرمز المرسل إلى بريدك الإلكتروني.",
  },
} as const

export function AuthPage({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter()
  const [language, setLanguage] = useState<"en" | "ar">("en")
  const [clientReady, setClientReady] = useState(false)
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [otp, setOtp] = useState("")
  const [otpSent, setOtpSent] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error">("error")
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; password?: string; otp?: string }>({})
  const isSubmitting = useRef(false)
  const ar = language === "ar"

  useEffect(() => {
    setClientReady(true)
  }, [])
  const t = labels[language]

  const clearFeedback = (field?: "name" | "email" | "password" | "otp") => {
    if (field) setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setMessage("")
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting.current) return
    isSubmitting.current = true
    setMessage("")
    setFieldErrors({})

    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()
    const nextErrors: { name?: string; email?: string; password?: string; otp?: string } = {}
    if (mode === "signup" && cleanName.length < 2) nextErrors.name = t.nameRequired
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) nextErrors.email = t.invalidEmail
    if ((mode === "signup" || (mode === "forgot" && otpSent)) && password.length < 8) nextErrors.password = t.passwordShort
    else if (mode === "login" && !password) nextErrors.password = t.passwordRequired
    if (mode === "forgot" && otpSent && !otp.trim()) nextErrors.otp = t.codeRequired
    if (Object.keys(nextErrors).length) {
      setFieldErrors(nextErrors)
      isSubmitting.current = false
      return
    }

    setBusy(true)
    let redirecting = false
    try {
      if (mode === "forgot" && !otpSent) {
        const result = await authClient.forgetPassword.emailOtp({ email: cleanEmail })
        if (result.error) throw result.error
        setOtpSent(true)
        setMessageType("success")
        setMessage(t.resetSent)
        return
      }

      if (mode === "forgot") {
        const checked = await authClient.emailOtp.checkVerificationOtp({ email: cleanEmail, otp: otp.trim(), type: "forget-password" })
        if (checked.error) throw checked.error
        const result = await authClient.emailOtp.resetPassword({ email: cleanEmail, otp: otp.trim(), password })
        if (result.error) throw result.error
        setMode("login")
        setOtpSent(false)
        setOtp("")
        setPassword("")
        setMessageType("success")
        setMessage(t.resetDone)
        return
      }

      const result = mode === "login"
        ? await authClient.signIn.email({ email: cleanEmail, password })
        : await authClient.signUp.email({ name: cleanName, email: cleanEmail, password })
      if (result.error) {
        const field = getAuthErrorField(result.error, mode)
        if (field) setFieldErrors({ [field]: getAuthErrorMessage(result.error, language, mode) })
        else setMessage(getAuthErrorMessage(result.error, language, mode))
        return
      }

      const sessionResponse = await fetch("/api/auth/get-session", { cache: "no-store", credentials: "include" })
      const session = await sessionResponse.json().catch(() => null) as { user?: { id?: string } } | null
      if (!sessionResponse.ok || !session?.user?.id) {
        setMessage(t.sessionError)
        return
      }

      redirecting = true
      setMessageType("success")
      setMessage(mode === "login" ? t.loginSuccess : t.signupSuccess)
      window.setTimeout(() => {
        router.replace("/")
        router.refresh()
        isSubmitting.current = false
      }, 900)
    } catch (error) {
      setMessageType("error")
      const field = getAuthErrorField(error, mode)
      if (field) setFieldErrors({ [field]: getAuthErrorMessage(error, language, mode) })
      else setMessage(getAuthErrorMessage(error, language, mode))
    } finally {
      if (!redirecting) {
        setBusy(false)
        isSubmitting.current = false
      }
    }
  }

  return (
    <main className="auth-page" lang={language} dir={ar ? "rtl" : "ltr"}>
      <header className="auth-page-header">
        <Link href="/" className="public-brand" aria-label="MANARA TECH home"><span className="public-brand-mark" aria-hidden="true"><Image src="/manara-symbol.svg" alt="" width={32} height={32} /></span><span>MANARA TECH</span></Link>
        <button className="public-language" type="button" onClick={() => setLanguage(ar ? "en" : "ar")}><span>{ar ? "English" : "العربية"}</span></button>
      </header>
      <section className="auth-card" aria-labelledby="auth-title">
        <Link href="/" className="auth-back"><ArrowLeft size={15} />{t.back}</Link>
        <div className="auth-card-icon">{mode === "forgot" ? <KeyRound size={20} /> : mode === "signup" ? <ShieldCheck size={20} /> : <Mail size={20} />}</div>
        <h1 id="auth-title">{mode === "login" ? t.login : mode === "signup" ? t.signup : t.forgot}</h1>
        <p className="auth-intro">{mode === "login" ? t.loginIntro : mode === "signup" ? t.signupIntro : t.forgotIntro}</p>
        <form className="auth-form" data-hydrated={clientReady ? "true" : "false"} onSubmit={submit} aria-busy={busy ? "true" : undefined}>
          {mode === "signup" && <label htmlFor="auth-name">{t.name}<input id="auth-name" type="text" value={name} onChange={(event) => { setName(event.target.value); clearFeedback("name") }} autoComplete="name" maxLength={100} aria-required="true" disabled={busy} aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? "auth-name-error" : undefined} />{fieldErrors.name && <span id="auth-name-error" className="auth-field-error" role="alert">{fieldErrors.name}</span>}</label>}
          <label htmlFor="auth-email">{t.email}<input id="auth-email" type="text" value={email} onChange={(event) => { setEmail(event.target.value); clearFeedback("email") }} autoComplete="email" autoCapitalize="none" spellCheck={false} inputMode="email" maxLength={254} aria-required="true" disabled={busy} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "auth-email-error" : undefined} />{fieldErrors.email && <span id="auth-email-error" className="auth-field-error" role="alert">{fieldErrors.email}</span>}</label>
          {mode === "forgot" && otpSent && <label htmlFor="auth-otp">{t.confirm}<input id="auth-otp" value={otp} onChange={(event) => { setOtp(event.target.value); clearFeedback("otp") }} inputMode="numeric" autoComplete="one-time-code" aria-required="true" disabled={busy} aria-invalid={Boolean(fieldErrors.otp)} aria-describedby={fieldErrors.otp ? "auth-otp-error" : undefined} />{fieldErrors.otp && <span id="auth-otp-error" className="auth-field-error" role="alert">{fieldErrors.otp}</span>}</label>}
          {(mode !== "forgot" || otpSent) && <label htmlFor="auth-password">{t.password}<span className="auth-password-wrap"><input id="auth-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => { setPassword(event.target.value); clearFeedback("password") }} autoComplete={mode === "login" ? "current-password" : "new-password"} aria-required="true" disabled={busy} aria-invalid={Boolean(fieldErrors.password)} aria-describedby={fieldErrors.password ? "auth-password-error" : mode === "signup" ? "auth-password-hint" : undefined} /><button className="auth-password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? t.hidePassword : t.showPassword} aria-pressed={showPassword} disabled={busy}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>{fieldErrors.password && <span id="auth-password-error" className="auth-field-error" role="alert">{fieldErrors.password}</span>}</label>}
          {mode === "signup" && <p id="auth-password-hint" className="auth-hint">{t.passwordHint}</p>}
          {mode === "forgot" && otpSent && <p className="auth-hint">{t.codeHint}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy && <LoaderCircle className="premium-spinner" size={16} aria-hidden="true" />}{busy ? mode === "login" ? t.loadingLogin : mode === "signup" ? t.loadingSignup : t.loadingReset : mode === "login" ? t.submitLogin : mode === "signup" ? t.submitSignup : otpSent ? t.reset : t.sendCode}</button>
        </form>
        {message && <p className={`auth-message auth-message-${messageType}`} role={messageType === "error" ? "alert" : "status"} aria-live={messageType === "error" ? "assertive" : "polite"}>{message}</p>}
        <div className="auth-links">
          {mode === "login" && <button type="button" onClick={() => { setMode("forgot"); setFieldErrors({}); setMessage("") }}>{t.forgotLink}</button>}
          {mode !== "forgot" && <Link href={mode === "login" ? "/sign-up" : "/login"}>{mode === "login" ? t.noAccount : t.hasAccount}</Link>}
          {mode === "forgot" && <button type="button" onClick={() => { setMode("login"); setFieldErrors({}); setMessage("") }}>{t.hasAccount}</button>}
        </div>
      </section>
    </main>
  )
}
