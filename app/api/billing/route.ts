import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { db } from "@/lib/db"
import { withTransientDatabaseRead } from "@/lib/db/reliability"
import { subscriptions } from "@/lib/db/schema"
import { getStripeMode, isStripeBillingReady } from "@/lib/stripe"
import { hasPremiumAccess } from "@/lib/billing/entitlements"
import { logApiFailure } from "@/lib/http/api-guards"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  try {
    const user = await getAuthenticatedUser()
    if (!user) {
      return NextResponse.json({
        authenticated: false,
        user: null,
        subscription: {
          plan: "free",
          status: "free",
          currentPeriodEnd: null,
          cancelAtPeriodEnd: false,
          isPremium: false,
          canManage: false,
        },
        stripeMode: getStripeMode(),
        billingReady: isStripeBillingReady(),
      }, { headers: { "Cache-Control": "private, no-store" } })
    }

    const [subscription] = await withTransientDatabaseRead("billing.subscription", () => db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id))
      .limit(1))

    const currentPeriodEnd = subscription?.currentPeriodEnd ?? null
    const isPremium = hasPremiumAccess(subscription)

    return NextResponse.json({
      authenticated: true,
      user: { name: user.name, email: user.email },
      subscription: {
        plan: subscription?.plan ?? "free",
        status: subscription?.status ?? "free",
        currentPeriodEnd: currentPeriodEnd?.toISOString() ?? null,
        cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd ?? false,
        isPremium,
        canManage: Boolean(subscription?.stripeCustomerId && subscription.providerReference),
      },
      stripeMode: getStripeMode(),
      billingReady: isStripeBillingReady(),
    }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    logApiFailure("api/billing GET", error)
    return NextResponse.json({ error: "Billing is temporarily unavailable. Please try again." }, {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    })
  }
}
