import { sql } from "drizzle-orm"
import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/auth/server"
import { db } from "@/lib/db"
import { withTransientDatabaseRead } from "@/lib/db/reliability"
import { logApiFailure } from "@/lib/http/api-guards"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  try {
    const user = await getAuthenticatedUser()
    if (!user) return NextResponse.json({ error: "Sign in to check database availability." }, {
      status: 401,
      headers: { "Cache-Control": "private, no-store" },
    })

    await withTransientDatabaseRead("database-health", () => db.execute(sql`select 1`))
    return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    logApiFailure("api/database-health GET", error)
    return NextResponse.json({ error: "Database availability could not be confirmed." }, {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    })
  }
}
