type SubscriptionLike = {
  status: string
  currentPeriodEnd: Date | null
} | null | undefined

export function hasPremiumAccess(subscription: SubscriptionLike, now = Date.now()) {
  const withinPaidPeriod = subscription?.currentPeriodEnd == null || subscription.currentPeriodEnd.getTime() > now
  return (subscription?.status === "active" && withinPaidPeriod)
    || (subscription?.status === "canceled"
      && subscription.currentPeriodEnd !== null
      && subscription.currentPeriodEnd !== undefined
      && subscription.currentPeriodEnd.getTime() > now)
}
