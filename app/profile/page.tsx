import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { ProfilePage } from "@/components/feynloop/profile-page"
import { getAuthenticatedUser } from "@/lib/auth/server"

export const metadata: Metadata = { title: "Your profile — FeynLoop", description: "Manage your FeynLoop account and learning journey." }

export default async function ProfileRoute() {
  const user = await getAuthenticatedUser()
  if (!user) redirect("/login")
  return <ProfilePage name={user.name} email={user.email} />
}
