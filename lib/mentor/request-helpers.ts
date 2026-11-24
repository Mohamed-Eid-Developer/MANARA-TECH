import { createHash } from "node:crypto"

export type MentorFailure = {
  category: "gateway_setup" | "provider_quota" | "timeout" | "provider_unavailable"
  status: 429 | 503 | 504
  error: string
  providerCode: "customer_verification_required" | "insufficient_quota" | "rate_limit_exceeded" | null
  upstreamStatus: number | null
  errorName: string
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" ? value as Record<string, unknown> : null
}

function getUpstreamStatus(error: unknown) {
  let current = asRecord(error)
  for (let depth = 0; current && depth < 4; depth += 1) {
    const status = current.statusCode ?? current.status
    if (typeof status === "number" && Number.isInteger(status)) return status
    current = asRecord(current.cause)
  }
  return null
}

function getProviderCode(error: unknown): MentorFailure["providerCode"] {
  let current = asRecord(error)
  for (let depth = 0; current && depth < 4; depth += 1) {
    const message = current.message
    if (typeof message === "string" && message.length <= 4096) {
      try {
        const parsed = JSON.parse(message) as { error?: { type?: unknown; code?: unknown } }
        const candidate = parsed.error?.type ?? parsed.error?.code
        if (candidate === "customer_verification_required" || candidate === "insufficient_quota" || candidate === "rate_limit_exceeded") {
          return candidate
        }
      } catch {
        // Provider messages are intentionally ignored unless they contain a known machine-readable error code.
      }
    }
    current = asRecord(current.cause)
  }
  return null
}

export function classifyMentorFailure(error: unknown): MentorFailure {
  const record = asRecord(error)
  const errorName = error instanceof Error ? error.name : "UnknownError"
  const upstreamStatus = getUpstreamStatus(error)
  const providerCode = getProviderCode(error)

  if (providerCode === "customer_verification_required") {
    return {
      category: "gateway_setup",
      status: 503,
      error: "The learning mentor is not enabled yet because AI Gateway billing is incomplete. Please ask your platform administrator to add a payment method in Vercel. Your question was not saved and your daily message was restored.",
      providerCode,
      upstreamStatus,
      errorName,
    }
  }

  if (providerCode === "insufficient_quota" || providerCode === "rate_limit_exceeded" || upstreamStatus === 429) {
    return {
      category: "provider_quota",
      status: 429,
      error: "The AI mentor service has reached its current provider quota. Please try again later. Your question was not saved and your daily message was restored.",
      providerCode,
      upstreamStatus,
      errorName,
    }
  }

  if (/timeout|abort/i.test(errorName) || record?.code === "ETIMEDOUT" || record?.code === "ECONNABORTED") {
    return {
      category: "timeout",
      status: 504,
      error: "The mentor took too long to respond. Please try again. Your question was not saved and your daily message was restored.",
      providerCode,
      upstreamStatus,
      errorName,
    }
  }

  return {
    category: "provider_unavailable",
    status: 503,
    error: "The mentor could not reply right now. Your question was not saved and your daily message was restored; please try again shortly.",
    providerCode,
    upstreamStatus,
    errorName,
  }
}

export function mentorMessageId(userId: string, requestId: string, role: "user" | "assistant") {
  const bytes = createHash("sha256").update(`mentor:${userId}:${requestId}:${role}`).digest().subarray(0, 16)
  bytes[6] = (bytes[6] & 0x0f) | 0x50
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = bytes.toString("hex")
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}
