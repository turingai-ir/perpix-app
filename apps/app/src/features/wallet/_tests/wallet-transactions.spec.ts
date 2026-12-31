import { expect, test, type Page } from "@playwright/test";

import { mockAuthenticatedSession } from "../../../../__tests__/support/auth-session";

async function setup(page: Page) {
  await page.route("**/api/v1/**", (route) =>
    route.fulfill({ json: { items: [], has_next: false } }),
  );
  await mockAuthenticatedSession(page);
  await page.route("**/api/v1/user/me", (route) =>
    route.fulfill({
      json: {
        name: "کاربر",
        email: null,
        phone_number: "09120000000",
        is_verified: true,
        scopes: [],
        is_active: true,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    }),
  );
  await page.route("**/api/v1/user/subscription/active**", (route) =>
    route.fulfill({ json: { plan: { is_default: false } } }),
  );
  await page.route("**/api/v1/wallet", (route) =>
    route.fulfill({
      json: {
        wallet_uuid: "w1",
        balance_usdmicro: 245000,
        is_active: true,
      },
    }),
  );
}

test("empty ledger shows the empty state and no pagination", async ({
  page,
}) => {
  await setup(page);
  await page.route("**/api/v1/wallet/transactions**", (route) =>
    route.fulfill({ json: { transactions: [], has_next: false } }),
  );
  await page.goto("/profile/wallet-transactions");
  await expect(page.getByText("هنوز تراکنشی توی کیف پولت نداری.")).toBeVisible({
    timeout: 15000,
  });
  await expect(page.locator("[data-finance-archive] nav")).toHaveCount(0);
});

test("a failed request offers a retry that refetches", async ({ page }) => {
  await setup(page);
  // Fail until the retry is pressed: how often the app retries by itself is not the point.
  let failing = true;
  let calls = 0;
  await page.route("**/api/v1/wallet/transactions**", (route) => {
    calls += 1;
    if (failing) return route.fulfill({ status: 500, json: {} });
    return route.fulfill({ json: { transactions: [], has_next: false } });
  });
  await page.goto("/profile/wallet-transactions");
  const retry = page.getByRole("button", { name: "تلاش مجدد" });
  await expect(retry).toBeVisible({ timeout: 30000 });
  const failedCalls = calls;
  failing = false;
  await retry.click();
  await expect(page.getByText("هنوز تراکنشی توی کیف پولت نداری.")).toBeVisible({
    timeout: 30000,
  });
  expect(calls).toBeGreaterThan(failedCalls);
});

test("phone width keeps the table out and avoids page overflow", async ({
  page,
}) => {
  await setup(page);
  await page.route("**/api/v1/wallet/transactions**", (route) =>
    route.fulfill({ json: { transactions: [], has_next: false } }),
  );
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/profile/wallet-transactions");
  await expect(
    page.getByRole("navigation", { name: "بخش‌های پروفایل" }),
  ).toBeVisible({ timeout: 15000 });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.getByRole("table")).toBeHidden();
});
