"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { ArrowLeft, Eye, EyeOff, KeyRound, LoaderCircle, Mail, ShieldCheck } from "lucide-react"
import { authClient, refreshAuthBoundData } from "@/lib/auth/client"
import { getAuthErrorMessage } from "@/lib/auth/error-messages"

type AuthMode = "login" | "signup" | "forgot"

const labels = {
  en: {
    back: "Back to MANARA TECH", login: "Welcome back", signup: "Create your account", forgot: "Reset your password",
    loginIntro: "Sign in to continue your learning journey.", signupIntro: "Create an account to save your progress and build your career plan.", forgotIntro: "We’ll email you a one-time code to securely reset your password.",
    name: "Full name", email: "Email address", password: "Password", confirm: "One-time code", submitLogin: "Sign in", submitSignup: "Create account", sendCode: "Send reset code", reset: "Reset password",
    forgotLink: "Forgot password?", noAccount: "New to MANARA TECH? Create an account", hasAccount: "Already have an account? Sign in", showPassword: "Show password", hidePassword: "Hide password", passwordHint: "Use at least 8 characters.", codeHint: "Enter the code sent to your email and choose a new password.",
    resetSent: "If an account matches that email, a reset code is on its way.", resetDone: "Your password has been updated. You can now sign in.", sessionError: "Your credentials were accepted, but the signed-in session could not be verified. Please try signing in again.",
  },
  ar: {
    back: "العودة إلى MANARA TECH", login: "مرحباً بعودتك", signup: "أنشئ حسابك", forgot: "إعادة تعيين كلمة المرور",
    loginIntro: "سجّل الدخول لمتابعة رحلتك التعليمية.", signupIntro: "أنشئ حساباً لحفظ تقدمك وبناء خطتك المهنية.", forgotIntro: "سنرسل رمزاً لمرة واحدة إلى بريدك لإعادة تعيين كلمة المرور بأمان.",
    name: "الاسم الكامل", email: "البريد الإلكتروني", password: "كلمة المرور", confirm: "رمز لمرة واحدة", submitLogin: "تسجيل الدخول", submitSignup: "إنشاء حساب", sendCode: "إرسال رمز الاستعادة", reset: "إعادة تعيين كلمة المرور",
    forgotLink: "هل نسيت كلمة المرور؟", noAccount: "جديد في MANARA TECH؟ أنشئ حساباً", hasAccount: "لديك حساب بالفعل؟ سجّل الدخول", showPassword: "إظهار كلمة المرور", hidePassword: "إخفاء كلمة المرور", passwordHint: "استخدم ٨ أحرف على الأقل.", codeHint: "أدخل الرمز المرسل إلى بريدك واختر كلمة مرور جديدة.",
    resetSent: "إذا كان البريد مرتبطاً بحساب، فسيصلك رمز إعادة التعيين.", resetDone: "تم تحديث كلمة المرور. يمكنك تسجيل الدخول الآن.", sessionError: "تم قبول بيانات الدخول، لكن تعذر التحقق من الجلسة. يرجى محاولة تسجيل الدخول مجدداً.",
  },
} as const

export function AuthPage({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter()
  const [language, setLanguage] = useState<"en" | "ar">("en")
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [otp, setOtp] = useState("")
  const [otpSent, setOtpSent] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  const ar = language === "ar"
  const t = labels[language]

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage("")
    setBusy(true)
    try {
      if (mode === "forgot" && !otpSent) {
        const result = await authClient.forgetPassword.emailOtp({ email })
        if (result.error) throw new Error("reset")
        setOtpSent(true)
        setMessage(t.resetSent)
        return
      }

      if (mode === "forgot") {
        const checked = await authClient.emailOtp.checkVerificationOtp({ email, otp, type: "forget-password" })
        if (checked.error) throw new Error("reset")
        const result = await authClient.emailOtp.resetPassword({ email, otp, password })
        if (result.error) throw new Error("reset")
        setMode("login")
        setOtpSent(false)
        setOtp("")
        setPassword("")
        setMessage(t.resetDone)
        return
      }

      const result = mode === "login"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ name, email, password })
      if (result.error) {
        setMessage(getAuthErrorMessage(result.error, language, mode))
        return
      }
      const session = await refreshAuthBoundData(true).catch(() => null)
      if (!session?.user?.name) {
        setMessage(t.sessionError)
        return
      }
      router.push("/")
      router.refresh()
    } catch (error) {
      setMessage(getAuthErrorMessage(error, language, mode))
    } finally {
      setBusy(false)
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
        <form className="auth-form" onSubmit={submit}>
          {mode === "signup" && <label>{t.name}<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} required /></label>}
          <label>{t.email}<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={254} required /></label>
          {mode === "forgot" && otpSent && <label>{t.confirm}<input value={otp} onChange={(event) => setOtp(event.target.value)} inputMode="numeric" autoComplete="one-time-code" required /></label>}
          {(mode !== "forgot" || otpSent) && <label>{t.password}<span className="auth-password-wrap"><input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required /><button className="auth-password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? t.hidePassword : t.showPassword}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>}
          {mode === "signup" && <p className="auth-hint">{t.passwordHint}</p>}
          {mode === "forgot" && otpSent && <p className="auth-hint">{t.codeHint}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy && <LoaderCircle className="premium-spinner" size={16} />}{mode === "login" ? t.submitLogin : mode === "signup" ? t.submitSignup : otpSent ? t.reset : t.sendCode}</button>
        </form>
        {message && <p className="auth-message" role="status">{message}</p>}
        <div className="auth-links">
          {mode === "login" && <button type="button" onClick={() => { setMode("forgot"); setMessage("") }}>{t.forgotLink}</button>}
          {mode !== "forgot" && <Link href={mode === "login" ? "/sign-up" : "/login"}>{mode === "login" ? t.noAccount : t.hasAccount}</Link>}
          {mode === "forgot" && <button type="button" onClick={() => { setMode("login"); setMessage("") }}>{t.hasAccount}</button>}
        </div>
      </section>
    </main>
  )
}
