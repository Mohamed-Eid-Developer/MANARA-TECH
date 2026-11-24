import type Stripe from "stripe"
import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { subscriptions, stripeWebhookEvents } from "@/lib/db/schema"
import { isPlanKey } from "@/lib/billing/plans"
import { stripePriceMatchesPlan } from "@/lib/billing/stripe-catalog"
import { getStripe, getStripeMode } from "@/lib/stripe"
import { z } from "zod"
import { logApiFailure } from "@/lib/http/api-guards"

export const runtime = "nodejs"

function isSubscriptionEvent(type: string) {
  return type === "checkout.session.completed"
    || type === "checkout.session.async_payment_succeeded"
    || type === "checkout.session.async_payment_failed"
    || type === "customer.subscription.created"
    || type === "customer.subscription.updated"
    || type === "customer.subscription.deleted"
}

function getSubscriptionId(event: Stripe.Event) {
  if (event.type.startsWith("checkout.session.")) {
    const session = event.data.object as Stripe.Checkout.Session
    return typeof session.subscription === "string" ? session.subscription : session.subscription?.id
  }

  if (event.type.startsWith("customer.subscription.")) {
    return (event.data.object as Stripe.Subscription).id
  }

  return undefined
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  const signature = request.headers.get("stripe-signature")
  const mode = getStripeMode()

  if (!webhookSecret || !signature || (mode !== "test" && mode !== "live")) {
    return new Response("Stripe webhook is not configured.", { status: 503 })
  }

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, webhookSecret)
  } catch {
    return new Response("Invalid Stripe signature.", { status: 400 })
  }

  if (!isSubscriptionEvent(event.type)) return NextResponse.json({ received: true })

  const subscriptionId = getSubscriptionId(event)
  if (!subscriptionId) return NextResponse.json({ received: true, ignored: true })

  try {
    const stripe = getStripe()
    const remoteSubscription = await stripe.subscriptions.retrieve(subscriptionId, {
      expand: ["items.data.price"],
    })
    const expectedLiveMode = mode === "live"
    if (remoteSubscription.livemode !== expectedLiveMode) {
      return NextResponse.json({ received: true, ignored: true })
    }

    const userId = remoteSubscription.metadata.user_id
    const parsedUserId = z.uuid().safeParse(userId)
    const planKey = remoteSubscription.metadata.plan_key
    if (!parsedUserId.success || !isPlanKey(planKey) || remoteSubscription.metadata.catalog !== "feynloop_premium_v1") {
      return NextResponse.json({ received: true, ignored: true })
    }

    const item = remoteSubscription.items.data[0]
    if (!item || remoteSubscription.items.data.length !== 1) {
      return NextResponse.json({ received: true, ignored: true })
    }

    const price = typeof item.price === "string" ? await stripe.prices.retrieve(item.price) : item.price
    if (!stripePriceMatchesPlan(price, planKey)) {
      return NextResponse.json({ received: true, ignored: true })
    }

    const customerId = typeof remoteSubscription.customer === "string"
      ? remoteSubscription.customer
      : remoteSubscription.customer.id
    const status = remoteSubscription.status === "active"
      ? "active"
      : remoteSubscription.status === "past_due" || remoteSubscription.status === "unpaid"
        ? "past_due"
        : remoteSubscription.status === "canceled"
          ? "canceled"
          : "pending"

    await db.transaction(async (transaction) => {
      const [acceptedEvent] = await transaction
        .insert(stripeWebhookEvents)
        .values({ eventId: event.id })
        .onConflictDoNothing()
        .returning({ eventId: stripeWebhookEvents.eventId })

      if (!acceptedEvent) return

      await transaction
        .insert(subscriptions)
        .values({
          userId: parsedUserId.data,
          plan: planKey,
          status,
          provider: "stripe",
          providerReference: remoteSubscription.id,
          currentPeriodEnd: new Date(item.current_period_end * 1000),
          stripeCustomerId: customerId,
          stripePriceId: price.id,
          cancelAtPeriodEnd: remoteSubscription.cancel_at_period_end,
          livemode: remoteSubscription.livemode,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: subscriptions.userId,
          set: {
            plan: planKey,
            status,
            provider: "stripe",
            providerReference: remoteSubscription.id,
            currentPeriodEnd: new Date(item.current_period_end * 1000),
            stripeCustomerId: customerId,
            stripePriceId: price.id,
            cancelAtPeriodEnd: remoteSubscription.cancel_at_period_end,
            livemode: remoteSubscription.livemode,
            updatedAt: new Date(),
          },
        })
    })

    return NextResponse.json({ received: true })
  } catch (error) {
    logApiFailure("api/stripe/webhook POST", error)
    return new Response("Subscription sync failed. Stripe can retry this event.", { status: 500 })
  }
}
