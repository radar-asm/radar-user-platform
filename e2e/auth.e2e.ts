import { expect, test } from "@playwright/test";

test.describe("authentication", () => {
  test("redirects to login when there is no session", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("button", { name: "Sign In" })).toBeVisible();
  });

  test("shows an error for wrong credentials", async ({ page }) => {
    await page.goto("/login");
    await page.getByPlaceholder("name@company.com").fill("nobody@example.com");
    await page.getByPlaceholder("••••••••••••").fill("wrong-password-123");
    await page.getByRole("button", { name: "Sign In" }).click();

    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator(".bg-rose-50")).toBeVisible();
  });
});
