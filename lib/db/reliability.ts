import "server-only"

const transientSqlStates = new Set(["57P01", "57P02", "57P03", "40001"])
const transientNetworkCodes = new Set(["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "EPIPE"])

type CodedError = { code?: unknown; cause?: unknown }

function errorCode(error: unknown): string | null {
  let current: unknown = error
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth += 1) {
    const candidate = current as CodedError
    if (typeof candidate.code === "string") return candidate.code.slice(0, 32)
    current = candidate.cause
  }
  return null
}

function isTransientDatabaseError(error: unknown) {
  const code = errorCode(error)
  return Boolean(code && (code.startsWith("08") || transientSqlStates.has(code) || transientNetworkCodes.has(code)))
}

export async function withTransientDatabaseRead<T>(operation: string, read: () => Promise<T>): Promise<T> {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      return await read()
    } catch (error) {
      if (attempt === 2 || !isTransientDatabaseError(error)) throw error
      console.warn("[database] Retrying transient read", {
        operation,
        attempt,
        errorName: error instanceof Error ? error.name : "UnknownError",
        code: errorCode(error) ?? "unknown",
      })
      await new Promise((resolve) => setTimeout(resolve, 100 * attempt))
    }
  }

  throw new Error("Database read retry exhausted.")
}
