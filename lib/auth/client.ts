"use client"

import { createAuthClient } from "@neondatabase/auth/next"
import { mutate } from "swr"

export const authClient = createAuthClient()

type LearningSession = {
  authenticated: boolean
  user: { name: string; email: string } | null
}

const sessionEndpoints = ["/api/career-discovery", "/api/career-journeys"] as const

export async function refreshAuthBoundData(expectedAuthenticated?: boolean) {
  const response = await fetch("/api/learning", { cache: "no-store" })
  if (!response.ok) throw new Error("Your account session could not be verified.")

  const learning = await response.json() as LearningSession
  if (expectedAuthenticated !== undefined && learning.authenticated !== expectedAuthenticated) {
    throw new Error("Your account session could not be verified.")
  }

  await mutate("/api/learning", learning, { revalidate: false })
  await Promise.all(sessionEndpoints.map(async (endpoint) => {
    try {
      const endpointResponse = await fetch(endpoint, { cache: "no-store" })
      if (!endpointResponse.ok) return
      await mutate(endpoint, await endpointResponse.json(), { revalidate: false })
    } catch {
      return
    }
  }))

  return learning
}
