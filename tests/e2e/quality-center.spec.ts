import { expect, test } from "@playwright/test"

test.describe("[regression] [Authentication]", () => {
  test("login validates malformed email before sending a request", async ({ page }) => {
    await page.goto("/login")
    await page.locator('.auth-form[data-hydrated="true"]').waitFor()
    await page.getByLabel("Email address").fill("not-an-email")
    await page.locator("#auth-password").fill("password123")
    await page.getByRole("button", { name: "Sign in" }).click()

    await expect(page.locator("#auth-email-error")).toHaveText("Enter a valid email address.")
  })

  test("sign-up validates a missing name before sending a request", async ({ page }) => {
    await page.goto("/sign-up")
    await page.locator('.auth-form[data-hydrated="true"]').waitFor()
    await page.getByLabel("Email address").fill("learner@example.test")
    await page.locator("#auth-password").fill("password123")
    await page.getByRole("button", { name: "Create account" }).click()

    await expect(page.locator("#auth-name-error")).toHaveText("Enter your full name (at least 2 characters).")
  })
})

test.describe("[Dashboard]", () => {
  test("public landing page does not expose developer navigation", async ({ page }) => {
    await page.goto("/")

    await expect(page.getByRole("heading", { name: "Your next chapter starts with a clearer path." })).toBeVisible()
    await expect(page.getByRole("link", { name: "Quality & Reliability" })).toHaveCount(0)
  })
})

test.describe("[regression] [Career Discovery]", () => {
  test("guest can start the assessment without an account", async ({ page }) => {
    await page.goto("/")
    await page.locator('.app-shell[data-hydrated="true"]').waitFor({ state: "attached" })
    await page.locator("#choose-path").scrollIntoViewIfNeeded()
    await page.getByRole("button", { name: "Explore careers" }).click()

    await expect(page.getByRole("heading", { name: "Discover your direction" })).toBeVisible()
    await page.getByRole("button", { name: "Begin assessment" }).click()
    await expect(page.getByText(/Question 1 of 12/i)).toBeVisible()
  })
})

test.describe("[regression] [Authentication] [Admin Access]", () => {
  test("signed-out visitors are redirected away from the quality center", async ({ page }) => {
    await page.goto("/admin/quality")

    await expect(page).toHaveURL(/\/login\?next=/)
    await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible()
  })
})
