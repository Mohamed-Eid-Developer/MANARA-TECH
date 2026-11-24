"use client"

import Image from "next/image"
import Link from "next/link"
import { useState, type FormEvent, type KeyboardEvent } from "react"
import useSWR from "swr"
import {
  ArrowLeft, ArrowRight, BadgeCheck, CalendarClock, Check, CircleAlert,
  CreditCard, LoaderCircle, LockKeyhole, LogOut, Sparkles,
} from "lucide-react"
import { authClient, refreshAuthBoundData } from "@/lib/auth/client"
import { getAuthErrorMessage } from "@/lib/auth/error-messages"
import {
  cancelPremiumAtPeriodEnd, changePremiumPlan, createPremiumPortalSession,
  startPremiumCheckout,
} from "@/lib/billing/actions"
import { PREMIUM_PLAN_LIST, type PlanKey } from "@/lib/billing/plans"

type BillingPayload = {
  authenticated: boolean
  user: { name: string; email: string } | null
  subscription: {
    plan: string
    status: string
    currentPeriodEnd: string | null
    cancelAtPeriodEnd: boolean
    isPremium: boolean
    canManage: boolean
  }
  stripeMode: "test" | "live" | "live-disabled" | "unavailable"
  billingReady: boolean
}

type BillingError = Error & { status?: number }

const fetchBilling = async (url: string): Promise<BillingPayload> => {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) {
    const error = new Error("Billing status could not be loaded.") as BillingError
    error.status = response.status
    throw error
  }
  return response.json()
}

const copy = {
  en: {
    back: "Back to MANARA TECH", eyebrow: "MANARA TECH PREMIUM", title: "A clearer path, at your pace.",
    intro: "Choose how often you’d like to be billed. Every option includes the same MANARA TECH Premium membership.",
    test: "Test mode — no real charges. Premium only activates after a verified Stripe subscription event.",
    live: "Live billing is enabled for this account.", liveDisabled: "Live payments are intentionally disabled. Test checkout remains the only supported mode until a real account is configured.",
    unavailable: "Stripe isn’t available in this environment. No checkout or Premium access will be simulated.",
    webhookMissing: "Checkout is paused until a verified Stripe webhook secret is configured. No payment will be started and Premium will remain inactive.",
    monthly: "Monthly billing", semi_annual: "6-month billing", annual: "Annual billing", popular: "POPULAR", bestValue: "BEST VALUE",
    current: "Current plan", subscribe: "Choose plan", switch: "Switch plan", resume: "Resume plan", signInFirst: "Sign in to continue",
    trustTitle: "Simple, secure billing", trustText: "Checkout is hosted by Stripe. Plan changes and cancellations are only reflected after Stripe confirms them.",
    accountTitle: "Your membership", free: "Free plan", active: "Premium active", pending: "Payment confirmation pending", pastDue: "Payment needs attention", fixPayment: "Fix payment", canceled: "Membership ended", canceledAt: "Cancellation scheduled",
    renews: "Current period ends", account: "Signed in as", manage: "Manage billing", cancel: "Cancel at period end", signOut: "Sign out",
    authTitle: "Sign in to manage Premium", authIntro: "Your subscription is tied to your MANARA TECH account.", signIn: "Sign in", createAccount: "Create account", name: "Name", email: "Email", password: "Password", passwordHint: "Use at least 8 characters.", submitSignIn: "Sign in", submitSignUp: "Create account", switchToSignUp: "New to MANARA TECH? Create an account", switchToSignIn: "Already have an account? Sign in", authSuccess: "Account verified.", loading: "Checking your account…",
    actionError: "The billing action could not be completed.", portalError: "The Stripe billing portal is not configured yet.", noStatus: "Billing status is temporarily unavailable. Please try again.",
    returned: "You’ve returned from checkout. Premium will unlock only after Stripe verifies the subscription.", cancelledCheckout: "Checkout was cancelled. No subscription was created.",
    footer: "One membership. Three billing schedules. No access is granted from a browser redirect alone.",
    monthSuffix: "/ month", sixMonthSuffix: "/ every 6 months", yearSuffix: "/ year", currency: "EGP",
  },
  ar: {
    back: "العودة إلى MANARA TECH", eyebrow: "MANARA TECH بريميوم", title: "مسار أوضح، بإيقاعك.",
    intro: "اختر دورية الدفع المناسبة لك. جميع الخيارات تمنح عضوية MANARA TECH بريميوم نفسها.",
    test: "وضع الاختبار — لا توجد مدفوعات فعلية. لا تُفعّل بريميوم إلا بعد تأكيد اشتراك Stripe موثّق.",
    live: "الفوترة الفعلية مفعّلة لهذا الحساب.", liveDisabled: "المدفوعات الفعلية معطّلة عمداً. سيظل الاختبار الخيار الوحيد حتى إعداد حساب فعلي.",
    unavailable: "Stripe غير متاح في هذه البيئة. لن نحاكي عملية الدفع أو تفعيل بريميوم.",
    webhookMissing: "الدفع متوقف حتى إعداد سرّ Webhook موثّق من Stripe. لن تبدأ أي عملية دفع وستظل بريميوم غير مفعّلة.",
    monthly: "دفع شهري", semi_annual: "دفع كل ٦ أشهر", annual: "دفع سنوي", popular: "الأكثر شيوعاً", bestValue: "أفضل قيمة",
    current: "الخطة الحالية", subscribe: "اختر الخطة", switch: "تغيير الخطة", resume: "استئناف الخطة", signInFirst: "سجّل الدخول للمتابعة",
    trustTitle: "فوترة آمنة وواضحة", trustText: "تتم عملية الدفع عبر Stripe. لا يظهر تغيير الخطة أو الإلغاء إلا بعد تأكيد Stripe.",
    accountTitle: "عضويتك", free: "الخطة المجانية", active: "بريميوم مفعّلة", pending: "بانتظار تأكيد الدفع", pastDue: "تحتاج الدفعة إلى متابعة", fixPayment: "معالجة الدفع", canceled: "انتهت العضوية", canceledAt: "تم جدولة الإلغاء",
    renews: "نهاية الفترة الحالية", account: "مسجل الدخول باسم", manage: "إدارة الفوترة", cancel: "إلغاء عند نهاية الفترة", signOut: "تسجيل الخروج",
    authTitle: "سجّل الدخول لإدارة بريميوم", authIntro: "يرتبط اشتراكك بحسابك في MANARA TECH.", signIn: "تسجيل الدخول", createAccount: "إنشاء حساب", name: "الاسم", email: "البريد الإلكتروني", password: "كلمة المرور", passwordHint: "استخدم ٨ أحرف على الأقل.", submitSignIn: "تسجيل الدخول", submitSignUp: "إنشاء حساب", switchToSignUp: "جديد في MANARA TECH؟ أنشئ حساباً", switchToSignIn: "لديك حساب بالفعل؟ سجّل الدخول", authSuccess: "تم التحقق من الحساب.", loading: "جارٍ التحقق من حسابك…",
    actionError: "تعذّر إكمال إجراء الفوترة.", portalError: "لم يتم إعداد بوابة فوترة Stripe بعد.", noStatus: "حالة الفوترة غير متاحة مؤقتاً. حاول مجدداً.",
    returned: "عدت من صفحة الدفع. لن تُفعّل بريميوم إلا بعد تحقق Stripe من الاشتراك.", cancelledCheckout: "أُلغيت عملية الدفع ولم يُنشأ اشتراك.",
    footer: "عضوية واحدة، وثلاث دوريات دفع. لا تُفعّل العضوية اعتماداً على إعادة التوجيه وحدها.",
    monthSuffix: "/ شهرياً", sixMonthSuffix: "/ كل ٦ أشهر", yearSuffix: "/ سنوياً", currency: "ج.م",
  },
} as const

const comparisonCopy = {
  en: {
    title: "Choose the way you learn",
    intro: "The Free plan is a useful place to begin. Premium removes the limits when you are ready to go deeper.",
    feature: "Included feature",
    free: "Free",
    premium: "Premium",
    rows: [
      ["Career discovery", "Explore career paths", "Role-specific roadmap"],
      ["Learning library", "Core resources", "Full resource collection"],
      ["Progress tracking", "Track 3 resources", "Track everything"],
      ["Saved resources", "3 bookmarks", "Unlimited bookmarks"],
      ["Project portfolio", "2 projects", "Unlimited projects"],
      ["Learning mentor", "3 messages per day", "20 messages per day"],
    ],
  },
  ar: {
    title: "اختر طريقة تعلّمك",
    intro: "تمنحك الخطة المجانية بداية مفيدة، وتزيل بريميوم الحدود عندما ترغب في التعمق أكثر.",
    feature: "الميزة المتاحة",
    free: "مجاني",
    premium: "بريميوم",
    rows: [
      ["اكتشاف المسار", "استكشاف المسارات المهنية", "خارطة خاصة بالمسار"],
      ["مكتبة التعلّم", "الموارد الأساسية", "مجموعة الموارد كاملة"],
      ["تتبّع التقدم", "تتبّع ٣ موارد", "تتبّع جميع الموارد"],
      ["الموارد المحفوظة", "٣ موارد", "حفظ بلا حد"],
      ["ملف المشاريع", "مشروعان", "مشاريع بلا حد"],
      ["مرشد التعلّم", "٣ رسائل يومياً", "٢٠ رسالة يومياً"],
    ],
  },
} as const

function periodLabel(key: PlanKey, ar: boolean) {
  if (key === "monthly") return ar ? copy.ar.monthly : copy.en.monthly
  if (key === "semi_annual") return ar ? copy.ar.semi_annual : copy.en.semi_annual
  return ar ? copy.ar.annual : copy.en.annual
}

export function PremiumPageClient({ checkoutNotice }: { checkoutNotice: "returned" | "cancelled" | null }) {
  const [language, setLanguage] = useState<"en" | "ar">("en")
  const [authMode, setAuthMode] = useState<"sign-in" | "sign-up">("sign-in")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [authBusy, setAuthBusy] = useState(false)
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [authMessage, setAuthMessage] = useState("")
  const [notice, setNotice] = useState("")
  const ar = language === "ar"
  const t = copy[language]
  const { data, error, isLoading, mutate } = useSWR<BillingPayload, BillingError>("/api/billing", fetchBilling, {
    revalidateOnFocus: true,
    shouldRetryOnError: (requestError) => requestError.status !== 401,
  })
  const signedOut = data?.authenticated === false || error?.status === 401
  const available = data?.billingReady ?? false

  const handleAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthMessage("")
    setAuthBusy(true)
    try {
      const result = authMode === "sign-in"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ name, email, password })
      if (result.error) {
        setAuthMessage(getAuthErrorMessage(result.error, language, authMode === "sign-in" ? "login" : "signup"))
        return
      }
      const session = await refreshAuthBoundData(true)
      if (!session.user?.name) throw new Error("profile_setup_failed")
      setAuthMessage(t.authSuccess)
      await mutate()
    } catch (error) {
      setAuthMessage(getAuthErrorMessage(error, language, authMode === "sign-in" ? "login" : "signup"))
    } finally {
      setAuthBusy(false)
    }
  }

  const handleSignOut = async () => {
    setBusyAction("sign-out")
    setNotice("")
    try {
      const result = await authClient.signOut()
      if (result.error) throw result.error
      await refreshAuthBoundData(false)
      await mutate()
    } catch {
      setNotice(t.actionError)
    } finally {
      setBusyAction(null)
    }
  }

  const handlePlan = async (planKey: PlanKey) => {
    setNotice("")
    if (!data?.authenticated) {
      setAuthMode("sign-in")
      setNotice(t.signInFirst)
      document.getElementById("premium-auth")?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }
    if (!available) {
      setNotice(t.webhookMissing)
      return
    }

    const current = data.subscription
    if (current.status === "past_due" && current.canManage) {
      await handlePortal()
      return
    }
    if (current.status === "pending") {
      setNotice(t.pending)
      return
    }
    const isSamePlan = current.plan === planKey
    const isActive = current.isPremium
    if (isActive && isSamePlan && !current.cancelAtPeriodEnd) return

    if (isActive) {
      const confirmMessage = current.cancelAtPeriodEnd
        ? (ar ? "هل تريد استئناف عضويتك الحالية؟" : "Resume your current membership?")
        : (ar ? "سيُطبّق تغيير الخطة الآن مع احتساب أي فرق فوترة بواسطة Stripe. هل تريد المتابعة؟" : "Stripe will apply this plan change now and calculate any billing difference. Continue?")
      if (!window.confirm(confirmMessage)) return
      setBusyAction(`plan-${planKey}`)
      const result = await changePremiumPlan(planKey, crypto.randomUUID())
      setNotice(result.message || t.actionError)
      if (result.ok) await mutate()
      setBusyAction(null)
      return
    }

    setBusyAction(`plan-${planKey}`)
    const result = await startPremiumCheckout(planKey, crypto.randomUUID())
    if (result.ok && result.url) {
      window.location.assign(result.url)
      return
    }
    setNotice(result.message || t.actionError)
    setBusyAction(null)
  }

  const handleCancel = async () => {
    if (!window.confirm(ar
      ? "سيظل وصولك متاحاً حتى نهاية الفترة الحالية. هل تريد جدولة الإلغاء؟"
      : "Your access remains active through the current billing period. Schedule cancellation?")) return
    setNotice("")
    setBusyAction("cancel")
    const result = await cancelPremiumAtPeriodEnd(crypto.randomUUID())
    setNotice(result.message || t.actionError)
    if (result.ok) await mutate()
    setBusyAction(null)
  }

  const handlePortal = async () => {
    setNotice("")
    setBusyAction("portal")
    const result = await createPremiumPortalSession()
    if (result.ok && result.url) {
      window.location.assign(result.url)
      return
    }
    setNotice(result.message || t.portalError)
    setBusyAction(null)
  }

  const preventImeSubmit = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault()
  }

  const periodEnd = data?.subscription.currentPeriodEnd
    ? new Intl.DateTimeFormat(ar ? "ar-EG" : "en-EG", { dateStyle: "medium" }).format(new Date(data.subscription.currentPeriodEnd))
    : null

  return (
    <main className="premium-page" lang={language} dir={ar ? "rtl" : "ltr"}>
      <header className="premium-header">
        <Link href="/" className="premium-brand" aria-label="MANARA TECH home">
          <span className="brand-mark" aria-hidden="true"><Image src="/manara-symbol.svg" alt="" width={32} height={32} /></span>
          <span className="brand-name">MANARA TECH</span>
        </Link>
        <div className="premium-header-actions">
          <button className="premium-language" onClick={() => setLanguage(ar ? "en" : "ar")} aria-label={ar ? "Switch language to English" : "التبديل إلى العربية"}>
            {ar ? "English" : "العربية"}
          </button>
          <Link href="/" className="premium-back"><ArrowLeft size={15} />{t.back}</Link>
        </div>
      </header>

      <section className="premium-hero">
        <div className="premium-hero-copy">
          <p className="premium-eyebrow"><Sparkles size={14} />{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </div>
        <div className="premium-hero-mark" aria-hidden="true"><LockKeyhole size={26} /></div>
      </section>

      {data?.stripeMode === "test" && <div className="premium-mode-note" role="status"><CircleAlert size={17} />{t.test}</div>}
      {data?.stripeMode === "live" && <div className="premium-mode-note premium-mode-live" role="status"><BadgeCheck size={17} />{t.live}</div>}
      {data?.stripeMode === "live-disabled" && <div className="premium-mode-note" role="status"><CircleAlert size={17} />{t.liveDisabled}</div>}
      {data?.stripeMode === "unavailable" && <div className="premium-mode-note" role="status"><CircleAlert size={17} />{t.unavailable}</div>}
      {data?.stripeMode === "test" && !data.billingReady && <div className="premium-setup-note" role="status">{t.webhookMissing}</div>}
      {checkoutNotice && <div className={`premium-return-note ${checkoutNotice === "cancelled" ? "is-muted" : ""}`} role="status">{checkoutNotice === "returned" ? t.returned : t.cancelledCheckout}</div>}

      <section className="premium-plan-grid" aria-label={ar ? "خيارات فوترة بريميوم" : "Premium billing options"}>
        {PREMIUM_PLAN_LIST.map((plan) => {
          const planKey = plan.key as PlanKey
          const isCurrent = data?.subscription.plan === plan.key && data.subscription.isPremium
          const isResumable = isCurrent && data?.subscription.cancelAtPeriodEnd
          const price = plan.amount.toLocaleString(ar ? "ar-EG" : "en-EG")
          const suffix = planKey === "monthly" ? t.monthSuffix : planKey === "semi_annual" ? t.sixMonthSuffix : t.yearSuffix
          const buttonLabel = isResumable
            ? t.resume
            : isCurrent
              ? t.current
                : data?.subscription.status === "past_due"
                  ? t.fixPayment
                  : data?.subscription.status === "pending"
                    ? t.pending
                    : data?.subscription.isPremium
                      ? t.switch
                      : signedOut
                        ? t.signInFirst
                        : t.subscribe

          return (
            <article className="premium-plan-card" key={plan.key}>
              {plan.key === "annual" && <span className="premium-value-tag">{t.bestValue}</span>}
              <p className="premium-plan-name">{periodLabel(planKey, ar)}</p>
              <p className="premium-plan-price"><span>{t.currency}</span> {price}</p>
              <p className="premium-plan-period">{suffix}</p>
              <div className="premium-plan-separator" />
              <p className="premium-plan-detail">{ar ? "عضوية بريميوم كاملة، مع فوترة وفق هذه الدورية." : "The same Premium membership, billed on this schedule."}</p>
              {isCurrent && <span className="premium-current-badge"><Check size={13} />{t.current}</span>}
              <button
                className={`premium-plan-button ${plan.key === "annual" ? "primary" : ""}`}
                onClick={() => void handlePlan(planKey)}
                disabled={Boolean(busyAction) || (isCurrent && !isResumable) || (!data && !signedOut) || data?.subscription.status === "pending"}
              >
                {busyAction === `plan-${planKey}` ? <LoaderCircle className="premium-spinner" size={15} /> : null}
                {busyAction === `plan-${planKey}` ? t.loading : buttonLabel}
                {!busyAction && <ArrowRight size={15} />}
              </button>
            </article>
          )
        })}
      </section>

      <section className="premium-comparison" aria-labelledby="premium-comparison-title">
        <div className="premium-comparison-heading"><p className="premium-eyebrow">{ar ? "مجاني أو بريميوم" : "FREE VS PREMIUM"}</p><h2 id="premium-comparison-title">{comparisonCopy[language].title}</h2><p>{comparisonCopy[language].intro}</p></div>
        <div className="premium-comparison-scroll" role="region" aria-label={ar ? "مقارنة الخطط" : "Plan comparison"} tabIndex={0}>
          <table>
            <thead><tr><th scope="col">{comparisonCopy[language].feature}</th><th scope="col">{comparisonCopy[language].free}</th><th scope="col">{comparisonCopy[language].premium}</th></tr></thead>
            <tbody>{comparisonCopy[language].rows.map(([feature, free, premium]) => <tr key={feature}><th scope="row">{feature}</th><td>{free}</td><td>{premium}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="premium-expectations">
        <span className="premium-expectations-icon"><CreditCard size={18} /></span>
        <div>
          <h2>{t.trustTitle}</h2>
          <p>{t.trustText}</p>
        </div>
      </section>

      {data?.authenticated && data.user && <section className="premium-account-card" aria-labelledby="membership-heading">
        <div className="premium-account-heading">
          <span className="premium-account-icon"><CalendarClock size={19} /></span>
          <div>
            <p className="premium-eyebrow">{t.accountTitle}</p>
            <h2 id="membership-heading">{data.subscription.isPremium ? t.active : data.subscription.status === "past_due" ? t.pastDue : data.subscription.status === "pending" ? t.pending : data.subscription.status === "canceled" ? t.canceled : t.free}</h2>
          </div>
          <div className="premium-account-user"><span>{t.account}</span><strong>{data.user.name || data.user.email}</strong></div>
        </div>
        {(data.subscription.plan !== "free" || periodEnd) && <div className="premium-account-details">
          <span>{periodLabel((data.subscription.plan === "monthly" || data.subscription.plan === "semi_annual" || data.subscription.plan === "annual" ? data.subscription.plan : "monthly"), ar)}</span>
          {periodEnd && <span>{data.subscription.cancelAtPeriodEnd ? t.canceledAt : t.renews}: <strong>{periodEnd}</strong></span>}
        </div>}
        {notice && <p className="premium-action-message" role="status">{notice}</p>}
        <div className="premium-account-actions">
          {data.subscription.canManage && <button className="premium-secondary-button" onClick={() => void handlePortal()} disabled={!available || Boolean(busyAction)}>
            {busyAction === "portal" ? <LoaderCircle className="premium-spinner" size={15} /> : <CreditCard size={15} />}{t.manage}
          </button>}
          {data.subscription.isPremium && !data.subscription.cancelAtPeriodEnd && <button className="premium-cancel-button" onClick={() => void handleCancel()} disabled={!available || Boolean(busyAction)}>
            {busyAction === "cancel" ? <LoaderCircle className="premium-spinner" size={15} /> : null}{t.cancel}
          </button>}
          <button className="premium-secondary-button" onClick={() => void handleSignOut()} disabled={Boolean(busyAction)}>
            <LogOut size={15} />{t.signOut}
          </button>
        </div>
      </section>}

      {signedOut && <section className="premium-auth-card" id="premium-auth" aria-labelledby="premium-auth-heading">
        <div className="premium-auth-intro">
          <span className="premium-auth-icon"><LockKeyhole size={19} /></span>
          <div><h2 id="premium-auth-heading">{t.authTitle}</h2><p>{t.authIntro}</p></div>
        </div>
        <div className="premium-auth-tabs" role="group" aria-label={ar ? "طريقة الدخول" : "Account action"}>
          <button type="button" className={authMode === "sign-in" ? "is-active" : ""} onClick={() => { setAuthMode("sign-in"); setAuthMessage("") }}>{t.signIn}</button>
          <button type="button" className={authMode === "sign-up" ? "is-active" : ""} onClick={() => { setAuthMode("sign-up"); setAuthMessage("") }}>{t.createAccount}</button>
        </div>
        <form className="premium-auth-form" onSubmit={handleAuth} onKeyDown={preventImeSubmit}>
          {authMode === "sign-up" && <label>{t.name}<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={100} required /></label>}
          <label>{t.email}<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={254} required /></label>
          <label>{t.password}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={authMode === "sign-in" ? "current-password" : "new-password"} minLength={8} required /></label>
          {authMode === "sign-up" && <p className="premium-password-hint">{t.passwordHint}</p>}
          <button type="submit" className="premium-auth-submit" disabled={authBusy}>
            {authBusy && <LoaderCircle className="premium-spinner" size={15} />}{authBusy ? t.loading : authMode === "sign-in" ? t.submitSignIn : t.submitSignUp}
          </button>
        </form>
        {authMessage && <p className="premium-auth-message" role="status">{authMessage}</p>}
        <button type="button" className="premium-auth-toggle" onClick={() => { setAuthMode(authMode === "sign-in" ? "sign-up" : "sign-in"); setAuthMessage("") }}>
          {authMode === "sign-in" ? t.switchToSignUp : t.switchToSignIn}
        </button>
      </section>}

      {error && !signedOut && <div className="premium-error-note" role="alert"><CircleAlert size={16} />{t.noStatus}</div>}
      {notice && !data && <div className="premium-error-note" role="status">{notice}</div>}
      {isLoading && <p className="premium-loading" role="status"><LoaderCircle className="premium-spinner" size={15} />{t.loading}</p>}

      <footer className="premium-footer"><span>{t.footer}</span><Link href="/">{ar ? "الرئيسية" : "MANARA TECH home"}<ArrowRight size={14} /></Link></footer>
    </main>
  )
}
