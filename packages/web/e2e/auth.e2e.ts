import { test, expect } from "@playwright/test";

const TEST_EMAIL = `test-${Date.now()}@example.com`;
const TEST_PASSWORD = "Password123!";

test.describe("Authentication", () => {
  test("redirects unauthenticated user from /home to /login", async ({ page }) => {
    await page.goto("/home");
    await expect(page).toHaveURL(/\/login/);
  });

  test("shows validation error for wrong credentials", async ({ page }) => {
    await page.goto("/login");
    await page.fill('[type="email"]', "wrong@example.com");
    await page.fill('[type="password"]', "wrongpassword");
    await page.click('[type="submit"]');
    await expect(page.locator(".bg-red-50")).toBeVisible({ timeout: 5000 });
  });

  test("sign up → redirects to /home", async ({ page }) => {
    await page.goto("/signup");
    await page.fill('[placeholder*="Name"]', "Test User");
    await page.fill('[type="email"]', TEST_EMAIL);
    await page.fill('[type="password"]', TEST_PASSWORD);
    await page.click('[type="submit"]');
    await expect(page).toHaveURL(/\/home/, { timeout: 10_000 });
  });

  test("sign in with new credentials → redirects to /home", async ({ page }) => {
    await page.goto("/login");
    await page.fill('[type="email"]', TEST_EMAIL);
    await page.fill('[type="password"]', TEST_PASSWORD);
    await page.click('[type="submit"]');
    await expect(page).toHaveURL(/\/home/, { timeout: 10_000 });
  });

  test("forgot-password page shows confirmation after submit", async ({ page }) => {
    await page.goto("/forgot-password");
    await page.fill('[type="email"]', "any@example.com");
    await page.click('[type="submit"]');
    await expect(page.locator("text=Check your email")).toBeVisible({
      timeout: 5000,
    });
  });

  test("authenticated user redirected away from /login", async ({ page }) => {
    // Sign in first
    await page.goto("/login");
    await page.fill('[type="email"]', TEST_EMAIL);
    await page.fill('[type="password"]', TEST_PASSWORD);
    await page.click('[type="submit"]');
    await expect(page).toHaveURL(/\/home/, { timeout: 10_000 });

    // Now try to visit login again
    await page.goto("/login");
    await expect(page).toHaveURL(/\/home/);
  });
});
