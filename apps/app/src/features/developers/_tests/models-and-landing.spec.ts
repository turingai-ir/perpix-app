import { expect, type Page, test } from "@playwright/test";

import { mockShell } from "../../app-layout/_tests/mocks";

const model = (id: string, name: string, output: number) => ({
  name: id.toUpperCase(),
  public_id: id,
  display_name: name,
  protocols: ["anthropic_messages"],
  customer_pricing: {
    input: output / 5,
    output,
    cache_read: null,
    cache_creation: null,
    long_context_above: null,
    long_context: null,
  },
  failover_available: true,
  supports_prompt_cache: true,
});

const HAIKU = model("claude-haiku-5-5", "Claude Haiku 5.5", 5_000_000);
const SONNET = model("claude-sonnet-5-6", "Claude Sonnet 5.6", 15_000_000);

const mockPublic = async (page: Page, models: unknown[]) => {
  await page.route("**/api/v1/currency-exchange-rate**", (route) =>
    route.fulfill({
      json: { irr_per_usd: 1_100_000, date: "2026-12-20T00:00:00Z" },
    }),
  );
  await page.route("**/api/v1/llm-gateway/models", (route) =>
    route.fulfill({ json: models }),
  );
};

const mockMember = async (page: Page, models: unknown[]) => {
  await mockShell(page);
  await mockPublic(page, models);
  await page.route("**/api/v1/llm-gateway/keys/usage", (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route("**/api/v1/auth/api-tokens**", (route) => {
    if (route.request().method() !== "POST") {
      return route.fulfill({ json: { items: [], has_next: false } });
    }
    return route.fulfill({
      status: 201,
      json: {
        uuid: "k1",
        name: "Claude Code",
        scopes: ["llm_gateway:write"],
        created_at: "2026-12-01T00:00:00Z",
        expires_at: null,
        revoked_at: null,
        last_used_at: null,
        token: "ppx_live_test-secret",
      },
    });
  });
};

const shoot = async (page: Page, name: string) => {
  if (!process.env.SHOTS_DIR) return;
  await page.waitForTimeout(500);
  await page.screenshot({
    path: `${process.env.SHOTS_DIR}/${name}.jpg`,
    type: "jpeg",
    quality: 30,
    fullPage: true,
  });
};

const CONNECT_WITH = "اتصال با این مدل";

test("a single model is just a price, with nothing to choose", async ({
  page,
}) => {
  await mockMember(page, [HAIKU]);
  await page.goto("/developers/models");
  await expect(page.locator("[data-model]")).toContainText("۵٬۰۰۰ توکن");
  await expect(page.locator("[data-model]")).toContainText("≈ ۵۵۰٬۰۰۰ تومان");
  await expect(page.locator("[data-model]")).not.toContainText("$");
  await expect(page.getByRole("link", { name: "آموزش" })).toBeVisible();
  await expect(page.getByRole("link", { name: CONNECT_WITH })).toHaveCount(0);
  await shoot(page, "p4-models-one");

  await page.goto("/developers/connect/claude-code");
  await expect(
    page.getByRole("button", { name: "ساخت کلید و دستور" }),
  ).toBeVisible();
  await expect(page.getByRole("group", { name: "مدل اصلی" })).toHaveCount(0);
});

test("a model from an older server without public_id goes by its name", async ({
  page,
}) => {
  await mockMember(page, [{ ...HAIKU, public_id: undefined }]);
  await page.goto("/developers/models");

  const card = page.locator(`[data-model="${HAIKU.name}"]`);
  await expect(card).toContainText(HAIKU.name);
  await expect(card).not.toContainText("undefined");

  await page.goto("/developers/connect/claude-code");
  await page.getByRole("button", { name: "ساخت کلید و دستور" }).click();
  await expect(page.locator("pre")).toContainText(HAIKU.name);
  await expect(page.locator("pre")).not.toContainText("undefined");
});

test("the picked model does the work and the cheapest one the background jobs", async ({
  page,
}) => {
  await mockMember(page, [HAIKU, SONNET]);
  await page.goto("/developers/models");
  await shoot(page, "p4-models-two");
  await page
    .locator('[data-model="claude-sonnet-5-6"]')
    .getByRole("link", { name: CONNECT_WITH })
    .click();
  await page.getByRole("link", { name: "Claude Code" }).click();

  const main = page.getByRole("group", { name: "مدل اصلی" });
  const fast = page.getByRole("group", { name: "مدل سبک" });
  await expect(
    main.getByRole("button", { name: "claude-sonnet-5-6" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    fast.getByRole("button", { name: "claude-haiku-5-5" }),
  ).toHaveAttribute("aria-pressed", "true");
  await shoot(page, "p4-connect-two");

  await page.getByRole("button", { name: "ساخت کلید و دستور" }).click();
  const command = page.locator("pre");
  await expect(command).toContainText(
    '"ANTHROPIC_DEFAULT_SONNET_MODEL": "claude-sonnet-5-6"',
  );
  await expect(command).toContainText(
    '"ANTHROPIC_DEFAULT_HAIKU_MODEL": "claude-haiku-5-5"',
  );
});

test("Codex has no fast model to choose", async ({ page }) => {
  await mockMember(page, [HAIKU, SONNET]);
  await page.goto("/developers/connect/codex");
  await expect(page.getByRole("group", { name: "مدل اصلی" })).toBeVisible();
  await expect(page.getByRole("group", { name: "مدل سبک" })).toHaveCount(0);
});

for (const width of [360, 390, 1440]) {
  test(`a visitor picks a tool on /api and signs in to get it (${width})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    const memberCalls: string[] = [];
    await page.route("**/api/v1/**", (route) => {
      if (/api-tokens|keys\/usage|wallet/.test(route.request().url())) {
        memberCalls.push(route.request().url());
      }
      return route.fulfill({ status: 401, json: {} });
    });
    await mockPublic(page, [HAIKU]);
    await page.goto("/api");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("[data-model]")).toBeVisible();
    await expect(page.locator("pre")).toContainText("ppx_live_…");
    await expect(page.getByText("زمان ورودت تموم شد")).toHaveCount(0);
    // The page clips sideways overflow, so measure what would be cut off.
    const cutOff = await page
      .locator("main a, main button, main pre, main h3")
      .evaluateAll(
        (elements) =>
          elements.filter((element) => {
            const box = element.getBoundingClientRect();
            return box.left < 0 || box.right > window.innerWidth;
          }).length,
      );
    expect(cutOff).toBe(0);
    await shoot(page, `p4-api-${width}`);

    await page.getByRole("link", { name: "Codex CLI" }).click();
    await expect(page).toHaveURL(
      /\/auth.*%2Fdevelopers%2Fconnect%2Fcodex|\/login.*%2Fdevelopers%2Fconnect%2Fcodex/,
    );
    expect(memberCalls).toEqual([]);
  });
}
