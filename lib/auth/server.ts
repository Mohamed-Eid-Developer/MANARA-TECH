import "server-only"
import { createNeonAuth } from "@neondatabase/auth/next/server"

const baseUrl = process.env.NEON_AUTH_BASE_URL
const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET

if (!baseUrl || !cookieSecret) {
  throw new Error("Neon Managed Auth requires NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET.")
}

export const auth = createNeonAuth({
  baseUrl,
  cookies: { secret: cookieSecret },
})

export async function getAuthenticatedUser() {
  const { data } = await auth.getSession()
  return data?.user ?? null
}
