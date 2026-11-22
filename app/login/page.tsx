import type { Metadata } from "next"
import { AuthPage } from "@/components/feynloop/auth-page"

export const metadata: Metadata = { title: "Sign in — MANARA TECH", description: "Sign in to continue your MANARA TECH learning journey." }

export default function LoginPage() {
  return <AuthPage initialMode="login" />
}
