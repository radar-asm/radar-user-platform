import { expect, test } from "@playwright/test";
import { credentialsFromEnv, login, sidebarLink } from "./helpers";

const owner = credentialsFromEnv("E2E_OWNER");

test.describe("internal owner views", () => {
  test.skip(!owner, "Set E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD");

  test.beforeEach(async ({ page }) => {
    if (owner) await login(page, owner);
  });

  test("sidebar shows every platform view", async ({ page }) => {
    for (const name of [
      "Overview & Risk",
      "Scan History & Deltas",
      "CVE Inventory",
      "Team & Access",
    ]) {
      await expect(sidebarLink(page, name)).toBeVisible();
    }
  });

  test("each platform view loads without an error state", async ({ page }) => {
    for (const name of [
      "Scan History & Deltas",
      "CVE Inventory",
      "Team & Access",
      "Overview & Risk",
    ]) {
      await sidebarLink(page, name).click();
      await page.waitForLoadState("networkidle");
      await expect(page.getByText("Connection Error")).toHaveCount(0);
      await expect(page.getByText(/Unable to (load|fetch)/)).toHaveCount(0);
    }
  });
});
