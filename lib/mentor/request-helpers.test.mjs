import assert from "node:assert/strict"
import test from "node:test"
import { classifyMentorFailure, mentorMessageId } from "./request-helpers.ts"

test("Gateway account verification failure is explained without leaking provider details", () => {
  const error = new Error("Gateway call failed")
  error.statusCode = 403
  error.cause = new Error(JSON.stringify({ error: { type: "customer_verification_required", message: "private upstream detail" } }))

  const result = classifyMentorFailure(error)
  assert.equal(result.category, "gateway_setup")
  assert.equal(result.status, 503)
  assert.match(result.error, /administrator.*payment method/i)
  assert.doesNotMatch(result.error, /private upstream detail|customer_verification_required/)
})

test("provider quota and rate-limit failures are distinct from the user's daily limit", () => {
  const error = new Error("provider failure")
  error.statusCode = 429

  const result = classifyMentorFailure(error)
  assert.equal(result.category, "provider_quota")
  assert.equal(result.status, 429)
  assert.match(result.error, /provider quota/i)
})

test("timeout failures return a retryable gateway timeout", () => {
  const error = new Error("deadline exceeded")
  error.name = "APITimeoutError"

  const result = classifyMentorFailure(error)
  assert.equal(result.category, "timeout")
  assert.equal(result.status, 504)
  assert.match(result.error, /too long to respond/i)
})

test("unknown provider failures remain failures and never expose raw messages", () => {
  const result = classifyMentorFailure(new Error("sensitive provider payload"))
  assert.equal(result.category, "provider_unavailable")
  assert.equal(result.status, 503)
  assert.doesNotMatch(result.error, /sensitive provider payload/)
})

test("mentor message IDs are stable for retries and isolated by user and message role", () => {
  const first = mentorMessageId("user-a", "c2ed3a6e-54ae-4bd6-a733-f32127744c55", "user")
  assert.equal(first, mentorMessageId("user-a", "c2ed3a6e-54ae-4bd6-a733-f32127744c55", "user"))
  assert.notEqual(first, mentorMessageId("user-a", "c2ed3a6e-54ae-4bd6-a733-f32127744c55", "assistant"))
  assert.notEqual(first, mentorMessageId("user-b", "c2ed3a6e-54ae-4bd6-a733-f32127744c55", "user"))
})
