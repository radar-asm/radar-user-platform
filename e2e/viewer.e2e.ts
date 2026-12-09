import { expect, test } from "@playwright/test";
import { credentialsFromEnv, login, sidebarLink } from "./helpers";

const viewer = credentialsFromEnv("E2E_VIEWER");

test.describe("viewer views", () => {
  test.skip(!viewer, "Set E2E_VIEWER_EMAIL and E2E_VIEWER_PASSWORD");

  test.beforeEach(async ({ page }) => {
    if (viewer) await login(page, viewer);
  });

  test("does not show Team & Access", async ({ page }) => {
    await page.waitForLoadState("networkidle");
    await expect(sidebarLink(page, "Team & Access")).toHaveCount(0);
  });

  test("is redirected away from another organization's members page", async ({
    page,
  }) => {
    await page.goto("/dashboard/1/organization");
    await expect(page).not.toHaveURL(/\/organization$/);
  });
});
