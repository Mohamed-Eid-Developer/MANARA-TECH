import "server-only"
import Stripe from "stripe"

export type StripeMode = "test" | "live" | "live-disabled" | "unavailable"

export function getStripeMode(): StripeMode {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return "unavailable"
  if (/^(sk|rk)_test_/.test(key)) return "test"
  if (/^(sk|rk)_live_/.test(key)) {
    return process.env.STRIPE_ENABLE_LIVE === "true" ? "live" : "live-disabled"
  }
  return "unavailable"
}

export function isStripeBillingReady() {
  const mode = getStripeMode()
  return (mode === "test" || mode === "live") && Boolean(process.env.STRIPE_WEBHOOK_SECRET)
}

export function getStripe() {
  const mode = getStripeMode()
  if (mode !== "test" && mode !== "live") {
    throw new Error("Stripe is not enabled for this environment.")
  }

  return new Stripe(process.env.STRIPE_SECRET_KEY!)
}
