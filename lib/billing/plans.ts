export type BillingPlanDefinition = {
  key: string
  amount: number
  amountMinor: number
  period: string
  interval: "month" | "year"
  intervalCount: number
  lookupKey: string
}

export const PREMIUM_PLANS = {
  monthly: {
    key: "monthly",
    amount: 99,
    amountMinor: 9900,
    period: "month",
    interval: "month",
    intervalCount: 1,
    lookupKey: "feynloop_premium_monthly_egp_v1",
  },
  semi_annual: {
    key: "semi_annual",
    amount: 499,
    amountMinor: 49900,
    period: "6 months",
    interval: "month",
    intervalCount: 6,
    lookupKey: "feynloop_premium_semi_annual_egp_v1",
  },
  annual: {
    key: "annual",
    amount: 899,
    amountMinor: 89900,
    period: "year",
    interval: "year",
    intervalCount: 1,
    lookupKey: "feynloop_premium_annual_egp_v1",
  },
} as const satisfies Record<string, BillingPlanDefinition>

export type PlanKey = keyof typeof PREMIUM_PLANS

export const PREMIUM_PLAN_LIST = Object.values(PREMIUM_PLANS)

export function isPlanKey(value: unknown): value is PlanKey {
  return typeof value === "string" && Object.hasOwn(PREMIUM_PLANS, value)
}
