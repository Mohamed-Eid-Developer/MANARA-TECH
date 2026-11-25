const databaseConnectionErrorCodes = new Set(["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "EPIPE"])

const deploymentOriginVariables = [
  "NEXT_PUBLIC_SITE_URL",
  "V0_RUNTIME_URL",
  "V0_DEV_APP_URL",
  "V0_BUILD_URL",
  "V0_SANDBOX_URL",
  "VERCEL_URL",
  "VERCEL_PROJECT_PRODUCTION_URL",
] as const

function parseWebOrigin(value: string | null | undefined) {
  if (!value) return null

  try {
    const candidate = new URL(value.includes("://") ? value : `https://${value}`)
    if ((candidate.protocol !== "https:" && candidate.protocol !== "http:") || candidate.username || candidate.password) return null
    return candidate.origin
  } catch {
    return null
  }
}

function parseOriginHeader(value: string | null) {
  if (!value) return null

  try {
    const candidate = new URL(value)
    if ((candidate.protocol !== "https:" && candidate.protocol !== "http:") || candidate.username || candidate.password || candidate.origin !== value) return null
    return candidate
  } catch {
    return null
  }
}

function parseRefererOrigin(value: string | null) {
  if (!value) return null

  try {
    const candidate = new URL(value)
    if ((candidate.protocol !== "https:" && candidate.protocol !== "http:") || candidate.username || candidate.password) return null
    return candidate.origin
  } catch {
    return null
  }
}

function matchesForwardedOrigin(origin: URL, request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") return false

  const hosts = [
    request.headers.get("host"),
    ...(request.headers.get("x-forwarded-host")?.split(",") ?? []),
  ].map((value) => value?.trim()).filter((value): value is string => Boolean(value))
  const protocols = (request.headers.get("x-forwarded-proto") ?? "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean)
  const originProtocol = origin.protocol.slice(0, -1)

  if (hosts.some((host, index) => {
    const protocol = protocols[index] ?? (protocols.length === 1 ? protocols[0] : originProtocol)
    if (protocol !== "http" && protocol !== "https") return false

    try {
      const candidate = new URL(`${protocol}://${host}`)
      return !candidate.username && !candidate.password && candidate.pathname === "/" && candidate.origin === origin.origin
    } catch {
      return false
    }
  })) return true

  const forwarded = request.headers.get("forwarded") ?? ""
  for (const element of forwarded.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)) {
    try {
      const parameters = Object.fromEntries(element.split(";").map((part) => {
        const separator = part.indexOf("=")
        if (separator < 0) return ["", ""]
        const key = part.slice(0, separator).trim().toLowerCase()
        const value = part.slice(separator + 1).trim().replace(/^\"|\"$/g, "")
        return [key, value]
      }))
      const protocol = parameters.proto?.toLowerCase()
      const host = parameters.host
      if (!host || (protocol !== "http" && protocol !== "https")) continue
      const candidate = new URL(`${protocol}://${host}`)
      if (!candidate.username && !candidate.password && candidate.pathname === "/" && candidate.origin === origin.origin) return true
    } catch {
      continue
    }
  }

  return false
}

function logOriginRejection(request: Request) {
  const originHeader = request.headers.get("origin")
  const refererHeader = request.headers.get("referer")
  console.warn("[api-guards] Rejected request origin", {
    requestOrigin: parseWebOrigin(request.url),
    origin: originHeader === null ? "missing" : parseOriginHeader(originHeader)?.origin ?? "invalid",
    refererOrigin: refererHeader === null ? "missing" : parseRefererOrigin(refererHeader) ?? "invalid",
    host: request.headers.get("host")?.slice(0, 256) ?? null,
    forwardedHost: (request.headers.get("x-forwarded-host") ?? "").split(",").map((value) => value.trim().slice(0, 256)).filter(Boolean).slice(0, 3),
    forwardedProto: (request.headers.get("x-forwarded-proto") ?? "").split(",").map((value) => value.trim().slice(0, 32)).filter(Boolean).slice(0, 3),
    fetchSite: request.headers.get("sec-fetch-site")?.slice(0, 32) ?? null,
    hasForwardedHeader: request.headers.has("forwarded"),
  })
}

export function isSameOriginRequest(request: Request) {
  const requestOrigin = parseWebOrigin(request.url)
  const trustedOrigins = new Set<string>(requestOrigin ? [requestOrigin] : [])
  for (const variable of deploymentOriginVariables) {
    const configuredOrigin = parseWebOrigin(process.env[variable])
    if (configuredOrigin) trustedOrigins.add(configuredOrigin)
  }

  const originHeader = request.headers.get("origin")
  let verified = false
  if (originHeader !== null) {
    const origin = parseOriginHeader(originHeader)
    verified = origin !== null && (trustedOrigins.has(origin.origin) || matchesForwardedOrigin(origin, request))
  } else {
    const refererOrigin = parseRefererOrigin(request.headers.get("referer"))
    verified = refererOrigin !== null && (trustedOrigins.has(refererOrigin) || matchesForwardedOrigin(new URL(refererOrigin), request))
  }

  if (!verified) logOriginRejection(request)
  return verified
}

export function logApiFailure(scope: string, error: unknown) {
  const candidate = error !== null && typeof error === "object" && "code" in error ? error.code : undefined
  const code = typeof candidate === "string" ? candidate.slice(0, 32) : "unknown"
  const category = code.startsWith("08") || databaseConnectionErrorCodes.has(code)
    ? "database_connection"
    : /^[0-9A-Z]{5}$/.test(code)
      ? "database_operation"
      : "application"

  console.error(`[${scope}] Request failed`, {
    category,
    errorName: error instanceof Error ? error.name : "UnknownError",
    code,
  })
}
