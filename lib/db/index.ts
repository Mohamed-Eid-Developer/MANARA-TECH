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

let databaseUrl: URL
try {
  databaseUrl = new URL(connectionString)
} catch {
  throw new Error("DATABASE_URL must be a valid Neon URL.")
}

if (databaseUrl.protocol !== "postgres:" && databaseUrl.protocol !== "postgresql:") {
  throw new Error("DATABASE_URL must use the PostgreSQL protocol.")
}

if (["prefer", "require", "verify-ca"].includes(databaseUrl.searchParams.get("sslmode") ?? "")) {
  databaseUrl.searchParams.set("sslmode", "verify-full")
}

if (process.env.VERCEL && !databaseUrl.hostname.includes("-pooler.")) {
  throw new Error("DATABASE_URL must use the existing Neon pooled endpoint in Vercel.")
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
  globalForDatabase.manaraTechPool = undefined
  globalForDatabase.manaraTechConnectionString = undefined
  void existingPool.end().catch(logPoolError)
}

const cachedPool = globalForDatabase.manaraTechPool
export const pool = cachedPool ?? new Pool({
  connectionString: databaseUrl.toString(),
  max: process.env.VERCEL ? 1 : 5,
  connectionTimeoutMillis: 5_000,
  idleTimeoutMillis: 10_000,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10_000,
  maxLifetimeSeconds: 300,
  statement_timeout: 15_000,
})

if (!cachedPool) pool.on("error", logPoolError)

globalForDatabase.manaraTechPool = pool
globalForDatabase.manaraTechConnectionString = connectionString

export const db = drizzle(pool, { schema })
