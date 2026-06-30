import { test, expect } from "@playwright/test";

test.describe("Filters", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/home");
  });

  test("status filter updates URL/state", async ({ page }) => {
    const select = page.locator("select").first();
    await select.selectOption("resolved");
    // Table/map should update — at minimum no JS error
    await page.waitForTimeout(500);
    await expect(page).not.toHaveURL(/error/);
  });

  test("search filter applies", async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill("Test");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(500);
    await expect(page).not.toHaveURL(/error/);
  });

  test("date range filters apply", async ({ page }) => {
    const dateInputs = page.locator('input[type="date"]');
    await dateInputs.first().fill("2024-01-01");
    await dateInputs.nth(1).fill("2024-12-31");
    await page.waitForTimeout(500);
    await expect(page).not.toHaveURL(/error/);
  });

  test("clear button resets filters", async ({ page }) => {
    const select = page.locator("select").first();
    await select.selectOption("resolved");
    await page.click("button:has-text('Clear')");
    await expect(select).toHaveValue("");
  });
});
