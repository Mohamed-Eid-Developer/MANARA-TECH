import "server-only"
import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schema"

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is required for MANARA TECH billing.")

const globalForDatabase = globalThis as typeof globalThis & { feynloopPool?: Pool }

export const pool = globalForDatabase.feynloopPool ?? new Pool({
  connectionString,
  max: 5,
  idleTimeoutMillis: 20_000,
})

if (process.env.NODE_ENV !== "production") globalForDatabase.feynloopPool = pool

export const db = drizzle(pool, { schema })
