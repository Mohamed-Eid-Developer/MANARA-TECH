import "server-only"
import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schema"

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is required for MANARA TECH data access.")

function neonEndpointId(value: string, variableName: string) {
  try {
    const endpoint = new URL(value).hostname.split(".")[0]?.replace(/-pooler$/, "")
    if (!endpoint) throw new Error("Missing Neon endpoint.")
    return endpoint
  } catch {
    throw new Error(`${variableName} must be a valid Neon URL.`)
  }
}

const authBaseUrl = process.env.NEON_AUTH_BASE_URL
if (authBaseUrl && neonEndpointId(connectionString, "DATABASE_URL") !== neonEndpointId(authBaseUrl, "NEON_AUTH_BASE_URL")) {
  throw new Error("DATABASE_URL and NEON_AUTH_BASE_URL target different Neon endpoints. Check the active branch configuration.")
}

function logPoolError(error: Error) {
  const code = "code" in error && typeof error.code === "string" ? error.code : "unknown"
  console.error("[database] Connection pool error", { errorName: error.name, code })
}

type DatabaseGlobal = typeof globalThis & {
  manaraTechPool?: Pool
  manaraTechConnectionString?: string
}

const globalForDatabase = globalThis as DatabaseGlobal
const existingPool = globalForDatabase.manaraTechPool
if (existingPool && globalForDatabase.manaraTechConnectionString !== connectionString) {
  existingPool.on("error", logPoolError)
  globalForDatabase.manaraTechPool = undefined
  globalForDatabase.manaraTechConnectionString = undefined
  void existingPool.end().catch(logPoolError)
}

const cachedPool = globalForDatabase.manaraTechPool
export const pool = cachedPool ?? new Pool({
  connectionString,
  max: 5,
  idleTimeoutMillis: 20_000,
})

if (!cachedPool) pool.on("error", logPoolError)

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.manaraTechPool = pool
  globalForDatabase.manaraTechConnectionString = connectionString
}

export const db = drizzle(pool, { schema })
