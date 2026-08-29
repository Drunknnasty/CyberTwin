import { test, expect } from "@playwright/test";

function uniqueEmail() {
  return `e2e-scenario-${Date.now()}@cybertwin.test`;
}

test.describe("Core scenario flow", () => {
  test("a user can add assets, build a scenario, and see a computed attack path", async ({ page }) => {
    // Register a fresh account so this test is independent of seed data.
    await page.goto("/register");
    await page.getByLabel("Organization name").fill("Scenario Flow Org");
    await page.getByLabel("Your name").fill("Flow Tester");
    await page.getByLabel("Work email").fill(uniqueEmail());
    await page.getByLabel("Password").fill("StrongPass123");
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    // Create two assets.
    await page.goto("/assets");
    await page.getByLabel("Name").fill("Entry Workstation");
    await page.getByRole("button", { name: /add asset/i }).click();
    await expect(page.getByText("Entry Workstation")).toBeVisible();

    await page.getByLabel("Name").fill("Critical Database");
    await page.getByLabel("Criticality").selectOption("CRITICAL");
    await page.getByRole("button", { name: /add asset/i }).click();
    await expect(page.getByText("Critical Database")).toBeVisible();

    // Link them so a path can exist.
    await page.getByText("Entry Workstation").click();
    await page.getByRole("combobox", { name: "Target asset" }).selectOption({ label: "Critical Database" });
    await page.locator('input[placeholder*="Relation"]').fill("network_reachable");
    await page.getByRole("button", { name: "Add trust relationship" }).click();
    await expect(
      page.getByRole("link", { name: "Critical Database" })
    ).toBeVisible();

    // Build a scenario between the two assets.
    await page.goto("/scenarios");
    await page.getByLabel("Scenario name").fill("Workstation to Database");
    await page.getByLabel("Entry point").selectOption({ label: "Entry Workstation" });
    await page.getByLabel("Target asset").selectOption({ label: "Critical Database" });
    await page.getByRole("button", { name: /generate attack path/i }).click();

    await expect(page).toHaveURL(/\/scenarios\/.+/);
    await expect(page.getByText(/baseline attack path/i)).toBeVisible();
    await expect(page.getByText(/risk score/i)).toBeVisible();
    await expect(page.getByText(/business impact/i)).toBeVisible();
  });
});
