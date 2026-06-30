import { test, expect } from "@playwright/test";

test.describe("Map Workflow", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to home — assumes session cookie exists from prior test or fixture
    await page.goto("/home");
    // Wait for map to load
    await page.waitForSelector(".leaflet-container", { timeout: 15_000 });
  });

  test("map renders with Leaflet container", async ({ page }) => {
    await expect(page.locator(".leaflet-container")).toBeVisible();
  });

  test("clicking a marker opens the sidebar", async ({ page }) => {
    const markers = page.locator(".leaflet-marker-icon");
    const count = await markers.count();
    if (count === 0) {
      test.skip();
      return;
    }

    await markers.first().click();
    await expect(page.locator("text=Report Details")).toBeVisible({
      timeout: 3000,
    });
  });

  test("sidebar closes when X is clicked", async ({ page }) => {
    const markers = page.locator(".leaflet-marker-icon");
    if ((await markers.count()) === 0) {
      test.skip();
      return;
    }

    await markers.first().click();
    await expect(page.locator("text=Report Details")).toBeVisible();
    await page.click('[aria-label="Close"]');
    await expect(page.locator("text=Report Details")).not.toBeVisible();
  });

  test("status transition button visible in sidebar", async ({ page }) => {
    const markers = page.locator(".leaflet-marker-icon");
    if ((await markers.count()) === 0) {
      test.skip();
      return;
    }
    await markers.first().click();
    // One of these status buttons should be visible
    const transitionBtns = page.locator(
      "button:has-text('Acknowledge'), button:has-text('Assign'), button:has-text('Resolve')"
    );
    await expect(transitionBtns.first()).toBeVisible({ timeout: 3000 });
  });
});
