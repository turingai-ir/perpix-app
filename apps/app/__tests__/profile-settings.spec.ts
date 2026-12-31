import { expect, test, type Page } from "@playwright/test";

import { mockAuthenticatedSession } from "./support/auth-session";

async function mockProfileData(page: Page) {
  // The dev server points at the real API: nothing may get past the mocks.
  await page.route("**/api/v1/**", (route) =>
    route.fulfill({ json: { items: [], has_next: false } }),
  );
  await mockAuthenticatedSession(page);
  await page.route("**/api/v1/user/me", async (route) => {
    await route.fulfill({
      json: {
        user_uuid: "user-1",
        phone_number: "09123456789",
        name: "کاربر تست",
        email: "user@example.com",
        is_verified: true,
        scopes: [],
        default_wallet_uuid: "wallet-1",
        is_active: true,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    });
  });
  await page.route("**/api/v1/wallet", async (route) => {
    await route.fulfill({
      json: {
        wallet_uuid: "wallet-1",
        owner_user_uuid: "user-1",
        name: "Main",
        balance_usdmicro: 12000,
        is_active: true,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    });
  });
  await page.route("**/api/v1/user/subscription/active**", async (route) => {
    await route.fulfill({
      json: {
        uuid: "subscription-1",
        plan: {
          uuid: "plan-1",
          name: "pro",
          display_name: "حرفه‌ای",
          description: null,
          scopes: [],
          allowed_models: [],
          base_price_usdmicro: 0,
          discounted_price_usdmicro: 0,
        },
        started_at: "2026-01-01T00:00:00Z",
        expires_at: "2027-01-01T00:00:00Z",
      },
    });
  });
}

test("shows account data and saves editable profile fields", async ({
  page,
}) => {
  await mockProfileData(page);
  let savedBody: unknown;
  await page.route("**/api/v1/user/me", async (route) => {
    if (route.request().method() !== "PATCH") return route.fallback();
    savedBody = route.request().postDataJSON();
    await route.fulfill({
      json: {
        name: "نام جدید",
        email: "user@example.com",
        phone_number: "09123456789",
      },
    });
  });

  await page.goto("/profile/settings");
  const main = page.getByRole("main");
  await expect(main.getByText("کاربر تست", { exact: true })).toBeVisible();
  await expect(main.getByText("09123456789", { exact: true })).toBeVisible();
  await expect(main.getByText("تأیید شده", { exact: true })).toBeVisible();
  await expect(page.getByLabel("نام کامل")).toHaveValue("کاربر تست");
  await expect(page.getByLabel("ایمیل")).toHaveValue("user@example.com");
  await expect(page.getByLabel("شماره تلفن همراه")).toBeDisabled();

  await page.getByLabel("نام کامل").fill("نام جدید");
  await page.getByRole("button", { name: "ذخیرهٔ تغییرات" }).click();
  await expect
    .poll(() => savedBody)
    .toEqual({ name: "نام جدید", email: "user@example.com" });
  await expect(page.getByText("اطلاعات حسابت به‌روز شد.")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByLabel("نام کامل")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    )
    .toBe(true);
});
