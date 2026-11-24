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

  const hosts = (request.headers.get("x-forwarded-host") ?? "").split(",").map((value) => value.trim()).filter(Boolean)
  const protocols = (request.headers.get("x-forwarded-proto") ?? "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean)
  return hosts.some((host, index) => {
    const protocol = protocols[index] ?? (protocols.length === 1 ? protocols[0] : "")
    if (protocol !== "http" && protocol !== "https") return false

    try {
      const candidate = new URL(`${protocol}://${host}`)
      return !candidate.username && !candidate.password && candidate.pathname === "/" && candidate.origin === origin.origin
    } catch {
      return false
    }
  })
}

export function isSameOriginRequest(request: Request) {
  const trustedOrigins = new Set<string>([new URL(request.url).origin])
  for (const variable of deploymentOriginVariables) {
    const configuredOrigin = parseWebOrigin(process.env[variable])
    if (configuredOrigin) trustedOrigins.add(configuredOrigin)
  }

  const originHeader = request.headers.get("origin")
  if (originHeader !== null) {
    const origin = parseOriginHeader(originHeader)
    return origin !== null && (trustedOrigins.has(origin.origin) || matchesForwardedOrigin(origin, request))
  }

  const refererOrigin = parseRefererOrigin(request.headers.get("referer"))
  return refererOrigin !== null && (trustedOrigins.has(refererOrigin) || matchesForwardedOrigin(new URL(refererOrigin), request))
}

export function logApiFailure(scope: string, error: unknown) {
  const code = error !== null && typeof error === "object" && "code" in error ? error.code : undefined
  console.error(`[${scope}] Request failed`, {
    errorName: error instanceof Error ? error.name : "UnknownError",
    code: typeof code === "string" ? code : "unknown",
  })
}
