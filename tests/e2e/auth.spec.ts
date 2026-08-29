import { test, expect } from "@playwright/test";

function uniqueEmail() {
  return `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@cybertwin.test`;
}

test.describe("Authentication", () => {
  test("unauthenticated users are redirected away from the dashboard", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("a new user can register, land on the dashboard, and sign out", async ({ page }) => {
    const email = uniqueEmail();

    await page.goto("/register");
    await page.getByLabel("Organization name").fill("E2E Test Org");
    await page.getByLabel("Your name").fill("E2E Tester");
    await page.getByLabel("Work email").fill(email);
    await page.getByLabel("Password").fill("StrongPass123");
    await page.getByRole("button", { name: /create account/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { name: /organization overview/i })).toBeVisible();

    await page.getByRole("button", { name: /sign out/i }).click();
    await expect(page).toHaveURL("/");
  });

  test("shows a validation error for a weak password", async ({ page }) => {
    await page.goto("/register");
    await page.getByLabel("Organization name").fill("E2E Test Org");
    await page.getByLabel("Your name").fill("E2E Tester");
    await page.getByLabel("Work email").fill(uniqueEmail());
    await page.getByLabel("Password").fill("weak");
    await page.getByRole("button", { name: /create account/i }).click();

    await expect(page.getByText("Password must be at least 10 characters")).toBeVisible();
  });

  test("shows an error for incorrect login credentials", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("nobody@cybertwin.test");
    await page.getByLabel("Password").fill("whatever-password");
    await page.getByRole("button", { name: /^sign in$/i }).click();

    await expect(page.getByText(/incorrect email or password/i)).toBeVisible();
  });
});
