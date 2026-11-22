import "server-only"
import type Stripe from "stripe"
import { PREMIUM_PLANS, type PlanKey } from "@/lib/billing/plans"
import { getStripe } from "@/lib/stripe"

const CATALOG_VERSION = "feynloop_premium_v1"

export function stripePriceMatchesPlan(price: Stripe.Price, planKey: PlanKey) {
  const plan = PREMIUM_PLANS[planKey]
  return price.currency === "egp"
    && price.unit_amount === plan.amountMinor
    && price.recurring?.interval === plan.interval
    && price.recurring.interval_count === plan.intervalCount
    && price.metadata.catalog === CATALOG_VERSION
    && price.metadata.plan_key === planKey
}

export async function ensurePlanPrice(planKey: PlanKey) {
  const stripe = getStripe()
  const plan = PREMIUM_PLANS[planKey]
  const existing = await stripe.prices.list({ lookup_keys: [plan.lookupKey], active: true, limit: 1 })
  const existingPrice = existing.data[0]

  if (existingPrice) {
    if (!stripePriceMatchesPlan(existingPrice, planKey)) {
      throw new Error("The configured Stripe price does not match this plan.")
    }
    return existingPrice
  }

  const products = await stripe.products.list({ active: true, limit: 100 })
  let product = products.data.find((item) => item.metadata.catalog === CATALOG_VERSION)

  if (!product) {
    product = await stripe.products.create({
      name: "MANARA TECH Premium",
      description: "MANARA TECH Premium career learning membership",
      metadata: { catalog: CATALOG_VERSION },
    }, { idempotencyKey: "feynloop-premium-product-v1" })
  }

  return stripe.prices.create({
    product: product.id,
    currency: "egp",
    unit_amount: plan.amountMinor,
    recurring: { interval: plan.interval, interval_count: plan.intervalCount },
    lookup_key: plan.lookupKey,
    nickname: `MANARA TECH Premium — ${plan.period}`,
    metadata: { catalog: CATALOG_VERSION, plan_key: planKey },
  }, { idempotencyKey: `feynloop-price-${planKey}-egp-v1` })
}
