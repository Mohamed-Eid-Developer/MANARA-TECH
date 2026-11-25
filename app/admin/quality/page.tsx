import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { QualityAccessDenied, QualityCenter } from "@/components/feynloop/quality-center"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { isQualityAdmin } from "@/lib/quality/access"
import { listQualityTestRuns } from "@/lib/quality/repository"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export const metadata: Metadata = {
  title: "Quality & Reliability — MANARA TECH",
  description: "Admin-only test execution, regression, and reliability results for MANARA TECH.",
  robots: { index: false, follow: false },
}

export default async function QualityPage() {
  const user = await getAuthenticatedUser()
  if (!user) redirect("/login?next=%2Fadmin%2Fquality")
  if (!isQualityAdmin(user.email)) return <QualityAccessDenied />

  try {
    const runs = await listQualityTestRuns()
    return <QualityCenter runs={runs} />
  } catch (error) {
    console.error("[quality-center] Test history could not be loaded", error instanceof Error ? error.name : "UnknownError")
    return <QualityCenter runs={[]} historyUnavailable />
  }
}
