import type { Metadata } from "next"
import { AuthPage } from "@/components/feynloop/auth-page"

export const metadata: Metadata = { title: "Create account — MANARA TECH", description: "Create a MANARA TECH account to save your progress and career plan." }

export default function SignUpPage() {
  return <AuthPage initialMode="signup" />
}
