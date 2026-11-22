import type { Metadata } from "next"
import { PremiumPageClient } from "@/components/feynloop/premium-page"

export const metadata: Metadata = {
  title: "MANARA TEC Premium — Flexible EGP billing",
  description: "Choose monthly, six-month, or annual MANARA TEC Premium billing in EGP. Stripe-confirmed subscriptions unlock Premium access.",
}

type PremiumPageProps = {
  searchParams: Promise<{ checkout?: string }>
}

export default async function PremiumPage({ searchParams }: PremiumPageProps) {
  const { checkout } = await searchParams
  const checkoutNotice = checkout === "returned" || checkout === "cancelled" ? checkout : null
  return <PremiumPageClient checkoutNotice={checkoutNotice} />
}
