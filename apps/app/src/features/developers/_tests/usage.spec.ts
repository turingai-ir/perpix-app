import { expect, type Page, test } from "@playwright/test";

import { mockShell } from "../../app-layout/_tests/mocks";

const RECEIPT = "0b6f1c0e-1111-4222-8333-444455556666";

const key = (uuid: string, name: string) => ({
  uuid,
  name,
  scopes: ["llm_gateway:write"],
  created_at: "2026-01-01T00:00:00Z",
  expires_at: "2099-01-01T00:00:00Z",
  revoked_at: null,
  daily_limit_usdmicro: 1_000_000,
  monthly_limit_usdmicro: null,
  key_last4: "9X2k",
  last_used_at: "2026-12-20T09:30:00Z",
});

const refusal = (token_uuid: string, reason: string, count: number) => ({
  token_uuid,
  reason,
  count,
  last_at: new Date(Date.now() - 5 * 60_000).toISOString(),
  last_model_name: reason === "model_not_found" ? "gpt-9" : null,
});

const mockUsage = async (page: Page) => {
  const calls = { requests: 0, days: [] as (string | null)[] };
  await mockShell(page);
  await page.route("**/api/v1/currency-exchange-rate**", (route) =>
    route.fulfill({
      json: { irr_per_usd: 1_100_000, date: "2026-12-20T00:00:00Z" },
    }),
  );
  await page.route("**/api/v1/llm-gateway/keys/usage", (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route("**/api/v1/llm-gateway/models", (route) =>
    route.fulfill({
      json: [
        {
          name: "ANTHROPIC_X",
          public_id: "claude-x",
          display_name: "Claude X",
        },
      ],
    }),
  );
  await page.route("**/api/v1/auth/api-tokens**", (route) =>
    route.fulfill({
      json: {
        items: [key("k1", "Claude Code"), key("k2", "Cursor")],
        has_next: false,
      },
    }),
  );
  await page.route("**/api/v1/llm-gateway/usage/daily**", (route) => {
    calls.days.push(new URL(route.request().url()).searchParams.get("days"));
    const date = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tehran",
    }).format(new Date());
    return route.fulfill({
      json: {
        days: 7,
        total_requests: 48,
        total_settled: 45,
        total_released: 3,
        total_charged_usdmicro: 4_000_000,
        daily: [
          {
            date,
            requests: 48,
            settled: 45,
            released: 3,
            charged_usdmicro: 4_000_000,
          },
        ],
        by_model: [
          {
            model_name: "ANTHROPIC_X",
            requests: 48,
            charged_usdmicro: 4_000_000,
          },
        ],
        by_key: [
          { token_uuid: "k1", requests: 40, charged_usdmicro: 3_000_000 },
          { token_uuid: null, requests: 8, charged_usdmicro: 1_000_000 },
        ],
      },
    });
  });
  await page.route("**/api/v1/llm-gateway/refusals**", (route) =>
    route.fulfill({
      json: [
        refusal("k1", "daily_limit", 42),
        refusal("k2", "insufficient_balance", 3),
        refusal("k2", "model_not_found", 2),
      ],
    }),
  );
  await page.route("**/api/v1/llm-gateway/requests**", (route) => {
    calls.requests += 1;
    return route.fulfill({
      json: {
        items: [
          {
            generation_uuid: RECEIPT,
            token_uuid: "k1",
            model_name: "ANTHROPIC_X",
            status: "RELEASED",
            input_tokens: null,
            output_tokens: null,
            cache_read_tokens: null,
            cache_creation_tokens: null,
            cost_usdmicro: null,
            settled_amount_usdmicro: null,
            release_reason: "nothing_to_bill",
            created_at: "2026-12-20T10:00:00Z",
          },
        ],
        has_next: false,
      },
    });
  });
  return calls;
};

test("usage says where the money went, why a tool stopped and what to do", async ({
  page,
}) => {
  const calls = await mockUsage(page);
  await page.goto("/developers/usage");
  await expect(page.getByText("۴٬۰۰۰ توکن").first()).toBeVisible();
  await expect(page.getByText("≈ ۴۴۰٬۰۰۰ تومان").first()).toBeVisible();
  await expect(page.getByText("Claude X")).toBeVisible();
  await expect(page.getByText("کلید حذف‌شده")).toBeVisible();

  await expect(
    page.locator('[data-refusal="insufficient_balance"]'),
  ).toContainText("Cursor");
  await expect(page.locator('[data-refusal="model_not_found"]')).toContainText(
    "gpt-9",
  );

  await expect(page.locator("canvas")).toBeVisible();
  // Single requests are not even fetched until someone asks.
  expect(calls.requests).toBe(0);
  await page.getByRole("button", { name: "جزئیات درخواست‌ها" }).click();
  const request = page.locator(`[data-request="${RECEIPT}"]`);
  await expect(request).toContainText("ناموفق، بدون هزینه");
  await expect(request).not.toContainText("nothing_to_bill");

  await page.getByRole("button", { name: "۳۰ روز" }).click();
  await expect.poll(() => calls.days.at(-1)).toBe("30");

  const limit = page.locator('[data-refusal="daily_limit"]');
  await expect(limit).toContainText("۴۲ بار");
  await limit.getByRole("link", { name: "تغییر سقف" }).click();
  await expect(page).toHaveURL(/\/developers$/);
  const sheet = page.getByRole("dialog");
  await expect(sheet).toContainText("Claude Code");
  await expect(sheet).toContainText("سقف روزانه پر شد");
  await expect(sheet).not.toContainText("موجودی کافی نبود");
});

test("usage still works when refusals cannot be read", async ({ page }) => {
  await mockUsage(page);
  await page.route("**/api/v1/llm-gateway/refusals**", (route) =>
    route.fulfill({ status: 404, json: {} }),
  );
  await page.goto("/developers/usage");
  await expect(page.getByText("Claude X")).toBeVisible();
  await expect(page.locator("[data-refusal]")).toHaveCount(0);
});

for (const width of [360, 390, 1440]) {
  test(`usage fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await mockUsage(page);
    await page.goto("/developers/usage");
    await expect(page.getByText("Claude X")).toBeVisible();
    await expect(page.locator("canvas")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    if (!process.env.SHOTS_DIR) return;
    await page.waitForTimeout(800);
    await page.screenshot({
      path: `${process.env.SHOTS_DIR}/p3-${width}.png`,
      scale: "css",
    });
    await page
      .getByRole("button", { name: "جزئیات درخواست‌ها" })
      .scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "جزئیات درخواست‌ها" }).click();
    await expect(page.locator("[data-request]")).toBeVisible();
    await page.locator("[data-request]").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({
      path: `${process.env.SHOTS_DIR}/p3-${width}-b.png`,
      scale: "css",
    });
  });
}
