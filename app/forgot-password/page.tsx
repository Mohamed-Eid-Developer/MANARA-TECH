import type { Metadata } from "next"
import { AuthPage } from "@/components/feynloop/auth-page"

export const metadata: Metadata = { title: "Reset password — MANARA TECH", description: "Securely reset your MANARA TECH account password." }

export default function ForgotPasswordPage() {
  return <AuthPage initialMode="forgot" />
}
