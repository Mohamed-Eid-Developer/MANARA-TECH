import "server-only"
import { createNeonAuth } from "@neondatabase/auth/next/server"

const baseUrl = process.env.NEON_AUTH_BASE_URL
const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET

if (!baseUrl || !cookieSecret) {
  throw new Error("Neon Managed Auth requires NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET.")
}

export const auth = createNeonAuth({
  baseUrl,
  cookies: {
    secret: cookieSecret,
    sameSite: process.env.NODE_ENV === "development" ? "none" : "lax",
  },
})

export async function getAuthenticatedUser() {
  const { data, error } = await auth.getSession()
  if (error) {
    if (error.status === 401) return null
    console.error("[auth] Session lookup failed", {
      status: error.status,
      code: error.code,
    })
    throw new Error("Authentication session verification is temporarily unavailable.")
  }
  return data?.user ?? null
}
