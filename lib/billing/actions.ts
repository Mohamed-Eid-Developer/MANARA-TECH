"use server"

import { headers } from "next/headers"
import { z } from "zod"
import { eq } from "drizzle-orm"
import Stripe from "stripe"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { db } from "@/lib/db"
import { withTransientDatabaseRead } from "@/lib/db/reliability"
import { subscriptions } from "@/lib/db/schema"
import { ensurePlanPrice } from "@/lib/billing/stripe-catalog"
import { getStripe, getStripeMode, isStripeBillingReady } from "@/lib/stripe"
import { PREMIUM_PLANS, type PlanKey } from "@/lib/billing/plans"
import { logApiFailure } from "@/lib/http/api-guards"

const actionInput = z.object({
  planKey: z.enum(["monthly", "semi_annual", "annual"]),
  requestId: z.uuid(),
})

export type BillingActionResult = {
  ok: boolean
  message: string
  url?: string
}

async function requireUser() {
  const user = await getAuthenticatedUser()
  if (!user) throw new Error("SIGN_IN_REQUIRED")
  return user
}

async function getSiteOrigin() {
  const requestHeaders = await headers()
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.V0_RUNTIME_URL,
    process.env.VERCEL_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    requestHeaders.get("origin"),
  ]

  for (const candidate of candidates) {
    if (!candidate) continue
    try {
      const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`)
      if (url.protocol === "https:" || (url.protocol === "http:" && url.hostname === "localhost")) {
        return url.origin
      }
    } catch {
      continue
    }
  }

  return "http://localhost:3000"
}

function unavailableMessage() {
  const mode = getStripeMode()
  if (mode === "live-disabled") return "Live Stripe payments are disabled. Use the sandbox until a live account is intentionally enabled."
  if (mode === "unavailable") return "Stripe checkout is unavailable in this environment. No payment was created."
  if (!process.env.STRIPE_WEBHOOK_SECRET) return "Checkout is waiting for a verified Stripe webhook secret. No payment was created."
  return "Stripe billing is unavailable. No payment was created."
}

async function getCurrentSubscription(userId: string) {
  const [subscription] = await withTransientDatabaseRead("billing.current-subscription", () => db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1))
  return subscription ?? null
}

async function getVerifiedStripeSubscription(userId: string) {
  const current = await getCurrentSubscription(userId)
  if (!current?.providerReference || !current.stripeCustomerId) return null

  const isLiveMode = getStripeMode() === "live"
  if (current.livemode !== isLiveMode) throw new Error("BILLING_MODE_MISMATCH")

  const stripe = getStripe()
  const subscription = await stripe.subscriptions.retrieve(current.providerReference)
  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id
  if (customerId !== current.stripeCustomerId || subscription.metadata.user_id !== userId) {
    throw new Error("SUBSCRIPTION_OWNERSHIP_MISMATCH")
  }

  return { current, subscription, stripe }
}

function failureMessage(error: unknown) {
  if (error instanceof Error && error.message === "SIGN_IN_REQUIRED") return "Sign in to manage your Premium membership."
  if (error instanceof Error && error.message === "BILLING_MODE_MISMATCH") return "This subscription belongs to a different Stripe mode and cannot be changed here."
  if (error instanceof Error && error.message === "SUBSCRIPTION_OWNERSHIP_MISMATCH") return "We could not verify this subscription for your account. No changes were made."
  if (error instanceof Stripe.errors.StripeError && ["currency_not_supported", "invalid_currency"].includes(error.code ?? "")) {
    return "EGP recurring billing is not available in this Stripe account yet. EGP prices remain visible; no payment or Premium access was created."
  }
  return "Stripe could not complete this request. No unverified Premium access was granted."
}

export async function startPremiumCheckout(planKey: unknown, requestId: unknown): Promise<BillingActionResult> {
  const parsed = actionInput.safeParse({ planKey, requestId })
  if (!parsed.success) return { ok: false, message: "Choose a valid Premium plan and try again." }
  if (!isStripeBillingReady()) return { ok: false, message: unavailableMessage() }

  try {
    const user = await requireUser()
    const existing = await getCurrentSubscription(user.id)
    if (existing?.status === "active" || existing?.status === "past_due") {
      return { ok: false, message: "Manage your current subscription before starting another one." }
    }
    if (existing?.currentPeriodEnd && existing.currentPeriodEnd.getTime() > Date.now()) {
      return { ok: false, message: "Your current paid period is still active. Manage your existing plan instead." }
    }

    const plan = PREMIUM_PLANS[parsed.data.planKey]
    const stripe = getStripe()
    const price = await ensurePlanPrice(parsed.data.planKey)
    const origin = await getSiteOrigin()
    const isLiveMode = getStripeMode() === "live"
    const reusableCustomer = existing?.stripeCustomerId && existing.livemode === isLiveMode
      ? { customer: existing.stripeCustomerId }
      : { customer_email: user.email }

    const session = await stripe.checkout.sessions.create({
      ui_mode: "hosted_page",
      mode: "subscription",
      line_items: [{ price: price.id, quantity: 1 }],
      ...reusableCustomer,
      client_reference_id: user.id,
      success_url: `${origin}/premium?checkout=returned`,
      cancel_url: `${origin}/premium?checkout=cancelled`,
      metadata: { catalog: "feynloop_premium_v1", user_id: user.id, plan_key: plan.key },
      subscription_data: {
        metadata: { catalog: "feynloop_premium_v1", user_id: user.id, plan_key: plan.key },
      },
    }, { idempotencyKey: `feynloop-checkout:${user.id}:${parsed.data.requestId}` })

    if (!session.url) return { ok: false, message: "Stripe did not return a hosted checkout URL. No payment was created." }
    return { ok: true, message: "Opening secure Stripe checkout.", url: session.url }
  } catch (error) {
    logApiFailure("billing server action", error)
    return { ok: false, message: failureMessage(error) }
  }
}

export async function changePremiumPlan(planKey: unknown, requestId: unknown): Promise<BillingActionResult> {
  const parsed = actionInput.safeParse({ planKey, requestId })
  if (!parsed.success) return { ok: false, message: "Choose a valid Premium plan and try again." }
  if (!isStripeBillingReady()) return { ok: false, message: unavailableMessage() }

  try {
    const user = await requireUser()
    const verified = await getVerifiedStripeSubscription(user.id)
    if (!verified || verified.subscription.status !== "active") {
      return { ok: false, message: "An active Stripe subscription is required to change plans." }
    }

    const nextPlanKey = parsed.data.planKey as PlanKey
    const nextPlan = PREMIUM_PLANS[nextPlanKey]
    const stripe = verified.stripe

    if (verified.current.plan === nextPlanKey) {
      if (!verified.subscription.cancel_at_period_end) {
        return { ok: false, message: "You are already on this plan." }
      }
      await stripe.subscriptions.update(verified.subscription.id, {
        cancel_at_period_end: false,
      }, { idempotencyKey: `feynloop-resume:${verified.subscription.id}:${parsed.data.requestId}` })
      return { ok: true, message: "Your cancellation was reversed. Stripe will confirm the updated membership shortly." }
    }

    const price = await ensurePlanPrice(nextPlanKey)
    const item = verified.subscription.items.data[0]
    if (!item || verified.subscription.items.data.length !== 1) {
      return { ok: false, message: "This subscription cannot be changed from MANARA TECH. No changes were made." }
    }

    await stripe.subscriptions.update(verified.subscription.id, {
      items: [{ id: item.id, price: price.id }],
      metadata: { catalog: "feynloop_premium_v1", user_id: user.id, plan_key: nextPlan.key },
      cancel_at_period_end: false,
      proration_behavior: "always_invoice",
      payment_behavior: "pending_if_incomplete",
    }, { idempotencyKey: `feynloop-plan-change:${verified.subscription.id}:${parsed.data.requestId}` })

    return { ok: true, message: "Your plan change was sent to Stripe. Premium access and the displayed plan will update after Stripe confirms it." }
  } catch (error) {
    logApiFailure("billing server action", error)
    return { ok: false, message: failureMessage(error) }
  }
}

export async function cancelPremiumAtPeriodEnd(requestId: unknown): Promise<BillingActionResult> {
  const parsedRequestId = z.uuid().safeParse(requestId)
  if (!parsedRequestId.success) return { ok: false, message: "Please retry the cancellation request." }
  if (!isStripeBillingReady()) return { ok: false, message: unavailableMessage() }

  try {
    const user = await requireUser()
    const verified = await getVerifiedStripeSubscription(user.id)
    if (!verified || verified.subscription.status !== "active") {
      return { ok: false, message: "An active Stripe subscription is required to cancel." }
    }
    if (verified.subscription.cancel_at_period_end) {
      return { ok: true, message: "Your plan is already set to cancel at the end of its billing period." }
    }

    await verified.stripe.subscriptions.update(verified.subscription.id, {
      cancel_at_period_end: true,
    }, { idempotencyKey: `feynloop-cancel:${verified.subscription.id}:${parsedRequestId.data}` })

    return { ok: true, message: "Cancellation was requested. Your current paid period remains active until its end date." }
  } catch (error) {
    logApiFailure("billing server action", error)
    return { ok: false, message: failureMessage(error) }
  }
}

export async function createPremiumPortalSession(): Promise<BillingActionResult> {
  if (!isStripeBillingReady()) return { ok: false, message: unavailableMessage() }

  try {
    const user = await requireUser()
    const current = await getCurrentSubscription(user.id)
    if (!current?.stripeCustomerId || !current.providerReference) {
      return { ok: false, message: "No Stripe customer is linked to this account yet." }
    }
    const isLiveMode = getStripeMode() === "live"
    if (current.livemode !== isLiveMode) return { ok: false, message: "This subscription belongs to a different Stripe mode." }

    const stripe = getStripe()
    const session = await stripe.billingPortal.sessions.create({
      customer: current.stripeCustomerId,
      return_url: `${await getSiteOrigin()}/premium`,
    })
    return { ok: true, message: "Opening your Stripe billing portal.", url: session.url }
  } catch (error) {
    logApiFailure("billing server action", error)
    return { ok: false, message: failureMessage(error) }
  }
}
