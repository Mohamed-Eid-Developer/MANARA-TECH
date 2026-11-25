import AppShell from "@/components/feynloop/app-shell"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { isQualityAdmin } from "@/lib/quality/access"

export const dynamic = "force-dynamic"

export default async function Page() {
  const user = await getAuthenticatedUser()
  return <AppShell initialUser={user ? { name: user.name, email: user.email } : null} isQualityAdmin={isQualityAdmin(user?.email)} />
}
