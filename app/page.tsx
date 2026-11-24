import AppShell from "@/components/feynloop/app-shell"
import { getAuthenticatedUser } from "@/lib/auth/server"

export const dynamic = "force-dynamic"

export default async function Page() {
  const user = await getAuthenticatedUser()
  return <AppShell initialUser={user ? { name: user.name, email: user.email } : null} />
}
