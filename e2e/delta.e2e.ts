import { expect, test } from "@playwright/test";
import { credentialsFromEnv, login } from "./helpers";

const owner = credentialsFromEnv("E2E_OWNER");

test("delta log shows an empty state for an organization without scans", async ({
  page,
}) => {
  test.skip(!owner, "Set E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD");
  if (owner) await login(page, owner);

  await page.goto("/dashboard/2/delta-log");

  await expect(page.getByText("No scan data yet")).toBeVisible();
  await expect(page.getByText("Connection Error")).toHaveCount(0);
});
