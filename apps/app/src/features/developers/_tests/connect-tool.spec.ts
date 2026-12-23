import { expect, type Page, test } from "@playwright/test";

import { mockShell } from "../../app-layout/_tests/mocks";

const TOKEN = "ppx_live_test-secret";

const mockGateway = async (page: Page) => {
  const state = { used: false, failing: 0, sent: null as unknown };
  const created = () => ({
    uuid: "k1",
    name: "Claude Code",
    scopes: ["llm_gateway:write"],
    created_at: "2026-12-01T00:00:00Z",
    expires_at: "2027-12-01T00:00:00Z",
    revoked_at: null,
    daily_limit_usdmicro: 1_000_000,
    monthly_limit_usdmicro: null,
    key_last4: "cret",
    last_used_at: state.used ? "2026-12-20T09:30:00Z" : null,
  });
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
      json: [{ name: "ANTHROPIC_X", public_id: "claude-haiku-5-5" }],
    }),
  );
  await page.route("**/api/v1/auth/api-tokens**", (route) => {
    if (route.request().method() !== "POST") {
      return route.fulfill({
        json: { items: state.sent ? [created()] : [], has_next: false },
      });
    }
    if (state.failing)
      return route.fulfill({ status: state.failing, json: {} });
    state.sent = route.request().postDataJSON();
    return route.fulfill({ status: 201, json: { ...created(), token: TOKEN } });
  });
  return state;
};

const shoot = async (page: Page, name: string) => {
  if (!process.env.SHOTS_DIR) return;
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${process.env.SHOTS_DIR}/${name}.png` });
};

test("picking a tool gives one ready command and notices the first use", async ({
  page,
}) => {
  const state = await mockGateway(page);
  await page.goto("/developers");
  await shoot(page, "p1-desktop-pick");
  await page.getByRole("link", { name: "Claude Code" }).click();
  await expect(page).toHaveURL(/\/developers\/connect\/claude-code$/);
  await expect(
    page.getByRole("button", { name: /۱٬۰۰۰ توکن.*≈ ۱۱۰٬۰۰۰ تومان/ }),
  ).toHaveAttribute("aria-pressed", "true");

  state.failing = 409;
  const create = page.getByRole("button", { name: "ساخت کلید و دستور" });
  await create.click();
  await expect(page.getByRole("alert")).toContainText("۲۰");
  state.failing = 0;
  await create.click();

  await expect(page.locator("pre")).toContainText(TOKEN);
  await expect(page.locator("pre")).toContainText("claude-haiku-5-5");
  expect(state.sent).toMatchObject({
    name: "Claude Code",
    scopes: ["llm_gateway:write"],
    daily_limit_usdmicro: 1_000_000,
  });
  await page.getByRole("button", { name: "Windows" }).click();
  await expect(page.locator("pre")).toContainText("Set-Content");
  await expect(page.getByRole("status").first()).toContainText("منتظر اتصال");
  await shoot(page, "p1-desktop-command");

  state.used = true;
  await expect(
    page.locator('[data-connection-status="connected"]'),
  ).toContainText("Claude Code وصل شد", { timeout: 8_000 });
  await shoot(page, "p1-desktop-connected");
});

test("Cursor gets fields to fill in instead of a command", async ({ page }) => {
  await mockGateway(page);
  await page.goto("/developers/connect/cursor");
  await page.getByRole("button", { name: "ساخت کلید و دستور" }).click();
  await expect(page.getByText(TOKEN)).toBeVisible();
  await expect(page.locator("pre")).toHaveCount(0);
  await shoot(page, "p1-desktop-cursor");
});

test("an unknown tool goes back to the list", async ({ page }) => {
  await mockGateway(page);
  await page.goto("/developers/connect/nope");
  await expect(page).toHaveURL(/\/developers\/connect$/);
});

for (const width of [360, 390]) {
  test.describe(`phone ${width}`, () => {
    test.use({
      viewport: { width, height: 844 },
      hasTouch: true,
      isMobile: true,
    });

    test("continues on the computer without putting a key in the link", async ({
      page,
    }) => {
      const state = await mockGateway(page);
      await page.goto("/developers");
      await shoot(page, `p1-${width}-pick`);
      await page.getByRole("link", { name: "Claude Code" }).click();
      await expect(
        page.getByRole("button", { name: "کپی لینک" }),
      ).toBeInViewport();
      expect(state.sent).toBeNull();
      await shoot(page, `p1-${width}-handoff`);

      await page.getByRole("button", { name: "همین‌جا ادامه می‌دم" }).click();
      await shoot(page, `p1-${width}-settings`);
      await page.getByRole("button", { name: "ساخت کلید و دستور" }).click();
      await expect(
        page.getByRole("button", { name: "کپی دستور" }),
      ).toBeInViewport();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      await shoot(page, `p1-${width}-command`);
    });
  });
}
