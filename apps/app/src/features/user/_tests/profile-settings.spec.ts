import { expect, test, type Page } from "@playwright/test";

import { mockAuthenticatedSession } from "../../../../__tests__/support/auth-session";

const user = {
  name: null as string | null,
  email: null as string | null,
  phone_number: "09123456789",
  is_verified: false,
  scopes: [],
  default_wallet_uuid: "wallet-1",
  is_active: true,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

async function setup(page: Page) {
  await page.route("**/api/v1/**", (route) =>
    route.fulfill({ json: { items: [], has_next: false } }),
  );
  await mockAuthenticatedSession(page);
  await page.route("**/api/v1/wallet", (route) =>
    route.fulfill({ status: 503, json: {} }),
  );
  await page.route("**/api/v1/user/subscription/active**", (route) =>
    route.fulfill({ status: 503, json: {} }),
  );
  await page.route("**/api/v1/user/me", (route) => {
    if (route.request().method() === "PATCH") {
      return route.fulfill({
        status: 422,
        json: { detail: [{ loc: ["body", "email"], msg: "invalid email" }] },
      });
    }
    return route.fulfill({ json: user });
  });
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]) {
  test(`profile frame and tabs at ${viewport.width}px`, async ({ page }) => {
    await setup(page);
    await page.setViewportSize(viewport);
    await page.goto("/profile");
    await expect(page).toHaveURL(/\/profile\/settings$/);
    const nav = page.getByRole("navigation", { name: "بخش‌های پروفایل" });
    await expect(nav.getByRole("link")).toHaveCount(3);
    await expect(nav.locator("[aria-current=page]")).toHaveCount(1);
    await nav.getByRole("link").nth(1).click();
    await expect(page).toHaveURL(/\/profile\/payments$/);
    await expect(nav.locator("[aria-current=page]")).toHaveText(/پرداخت/);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("settings renders for a nameless user and survives wallet failures", async ({
  page,
}) => {
  await setup(page);
  await page.goto("/profile/settings");
  await expect(page.getByText("همراه پرپیکس").first()).toBeVisible({
    timeout: 15000,
  });
  await expect(page.getByText("تأیید شده", { exact: true })).toHaveCount(0);
  await expect(
    page.getByRole("textbox", { name: "نام کامل", exact: true }),
  ).toBeVisible();
});

test("a 422 on save keeps the form editable", async ({ page }) => {
  await setup(page);
  await page.goto("/profile/settings");
  const name = page.getByRole("textbox", { name: "نام کامل", exact: true });
  await expect(name).toBeVisible({ timeout: 15000 });
  await name.fill("علی");
  const save = page.getByRole("button", { name: "ذخیرهٔ تغییرات", exact: true });
  await save.click();
  await expect(save).toBeEnabled();
  await expect(name).toBeEditable();
});
