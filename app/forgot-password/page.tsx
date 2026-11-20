import type { Metadata } from "next"
import { AuthPage } from "@/components/feynloop/auth-page"

export const metadata: Metadata = { title: "Reset password — FeynLoop", description: "Securely reset your FeynLoop account password." }

export default function ForgotPasswordPage() {
  return <AuthPage initialMode="forgot" />
}
