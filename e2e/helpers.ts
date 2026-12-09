import { expect, type Page } from "@playwright/test";

export interface Credentials {
  email: string;
  password: string;
}

export function credentialsFromEnv(prefix: string): Credentials | null {
  const email = process.env[`${prefix}_EMAIL`];
  const password = process.env[`${prefix}_PASSWORD`];
  return email && password ? { email, password } : null;
}

export async function login(page: Page, { email, password }: Credentials) {
  await page.goto("/login");
  await page.getByPlaceholder("name@company.com").fill(email);
  await page.getByPlaceholder("••••••••••••").fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

export function sidebarLink(page: Page, name: string) {
  return page.getByRole("link", { name, exact: true });
}
