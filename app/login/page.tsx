import type { Metadata } from "next"
import { AuthPage } from "@/components/feynloop/auth-page"

export const metadata: Metadata = { title: "Sign in — FeynLoop", description: "Sign in to continue your FeynLoop learning journey." }

export default function LoginPage() {
  return <AuthPage initialMode="login" />
}
