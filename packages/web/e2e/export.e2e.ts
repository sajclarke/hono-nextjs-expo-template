import { test, expect } from "@playwright/test";

test.describe("Export", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/home");
  });

  test("CSV download link has correct href", async ({ page }) => {
    const csvLink = page.locator("a[href*='format=csv']");
    await expect(csvLink).toBeVisible();
    const href = await csvLink.getAttribute("href");
    expect(href).toContain("format=csv");
    expect(href).toContain("/reports/export");
  });

  test("PDF download link has correct href", async ({ page }) => {
    const pdfLink = page.locator("a[href*='format=pdf']");
    await expect(pdfLink).toBeVisible();
    const href = await pdfLink.getAttribute("href");
    expect(href).toContain("format=pdf");
  });

  test("export links include active status filter", async ({ page }) => {
    const select = page.locator("select").first();
    await select.selectOption("resolved");

    const csvLink = page.locator("a[href*='format=csv']");
    const href = await csvLink.getAttribute("href");
    expect(href).toContain("status=resolved");
  });
});
