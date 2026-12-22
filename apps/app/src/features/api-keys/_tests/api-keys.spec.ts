import { expect, type Page, test } from "@playwright/test";

import { mockShell } from "../../app-layout/_tests/mocks";

const key = (uuid: string, name: string) => ({
  uuid,
  name,
  scopes: ["llm_gateway:write"],
  created_at: "2026-12-01T00:00:00Z",
  expires_at: "2027-12-01T00:00:00Z",
  revoked_at: null,
  spend_limit_usdmicro: null,
  spent_usdmicro: 0,
  daily_limit_usdmicro: 1_000_000,
  monthly_limit_usdmicro: null,
  key_last4: "9X2k",
  last_used_at: "2026-12-20T09:30:00Z",
});

const mockGatewayReads = async (page: Page) => {
  await page.route("**/api/v1/llm-gateway/models", (route) =>
    route.fulfill({
      json: [
        {
          name: "CLAUDE_HAIKU_4_5",
          public_id: "claude-haiku-4-5",
          display_name: "Claude Haiku 4.5",
          protocols: ["anthropic_messages"],
          customer_pricing: {
            input: 1_000_000,
            output: 5_000_000,
            cache_read: 100_000,
            cache_creation: 1_000_000,
          },
          failover_available: true,
          supports_prompt_cache: true,
        },
      ],
    }),
  );
  await page.route("**/api/v1/llm-gateway/requests**", (route) =>
    route.fulfill({
      json: {
        items: [
          {
            generation_uuid: "req-1",
            token_uuid: "k1",
            model_name: "CLAUDE_HAIKU_4_5",
            status: "SETTLED",
            input_tokens: 120,
            output_tokens: 45,
            cache_read_tokens: 0,
            cache_creation_tokens: 0,
            cost_usdmicro: 500,
            settled_amount_usdmicro: 500,
            release_reason: null,
            created_at: "2026-12-20T10:00:00Z",
          },
        ],
        has_next: false,
      },
    }),
  );
};

test("a user sees spending, creates a limited key with copy guard, and revokes one", async ({
  page,
}) => {
  await mockShell(page);
  await mockGatewayReads(page);
  let keys = [key("k1", "laptop")];
  let sent: unknown = null;
  await page.route("**/api/v1/llm-gateway/keys/usage", (route) =>
    route.fulfill({
      json: [
        { token_uuid: "k1", today_usdmicro: 250_000, month_usdmicro: 900_000 },
      ],
    }),
  );
  await page.route("**/api/v1/auth/api-tokens**", async (route) => {
    const request = route.request();
    if (request.method() === "POST") {
      sent = request.postDataJSON();
      const created = key("k2", "ci");
      keys = [...keys, created];
      return route.fulfill({
        status: 201,
        json: { ...created, token: "test-secret-key" },
      });
    }
    if (request.method() === "PATCH") {
      const patch = request.postDataJSON() as Record<string, unknown>;
      keys = keys.map((k) =>
        request.url().endsWith(k.uuid) ? { ...k, ...patch } : k,
      );
      const updated = keys.find((k) => request.url().endsWith(k.uuid));
      return route.fulfill({ json: updated });
    }
    if (request.method() === "DELETE") {
      keys = keys.filter((k) => !request.url().endsWith(k.uuid));
      return route.fulfill({ status: 204 });
    }
    return route.fulfill({ json: { items: keys, has_next: false } });
  });

  await page.goto("/developers/keys");

  const laptop = page.locator('[data-api-key="k1"]');
  await expect(laptop).toContainText("laptop");
  await expect(laptop).toContainText("9X2k");
  await expect(laptop.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "250000",
  );

  // Edit key name without revoking.
  await laptop.getByRole("button", { name: /ویرایش/ }).click();
  const editDialog = page.getByRole("dialog");
  await editDialog.getByLabel("نام کلید").fill("laptop-pro");
  await editDialog.getByRole("button", { name: "ذخیره تغییرات" }).click();
  await expect(laptop).toContainText("laptop-pro");

  await page.getByRole("button", { name: "ساخت کلید" }).click();
  const dialog = page.locator('[data-slot="dialog-content"]');
  await dialog.getByLabel("نام کلید").fill("ci");
  await dialog.getByLabel(/سقف روزانه/).fill("۵۰۰");
  await dialog.getByRole("button", { name: "ساخت کلید" }).click();
  await expect(dialog).toContainText("test-secret-key");
  await dialog.getByRole("button", { name: "opencode" }).click();
  await expect(dialog.locator("pre")).toContainText("claude-haiku-4-5");
  await dialog.getByRole("button", { name: "Codex CLI" }).click();
  await dialog.getByRole("button", { name: "PowerShell" }).click();
  await expect(dialog.locator("pre")).toContainText("codex --profile perpix");
  expect(sent).toMatchObject({
    name: "ci",
    scopes: ["llm_gateway:write"],
    daily_limit_usdmicro: 500_000,
  });

  // Guard closing without copying.
  await dialog.getByRole("button", { name: "تمام" }).click();
  await expect(dialog).toContainText("کپی نکردی");
  await dialog.getByRole("button", { name: "بله، ببند" }).click();
  await expect(page.locator('[data-api-key="k2"]')).toBeVisible();

  await laptop.getByRole("button", { name: "ابطال کلید" }).click();
  await page
    .locator('[data-slot="dialog-content"]')
    .getByRole("button", { name: "ابطال کلید" })
    .click();
  await expect(laptop).toHaveCount(0);

  // Check models and usage tabs.
  await page.getByRole("link", { name: "مدل‌ها و تعرفه" }).click();
  await expect(page.getByText("Claude Haiku 4.5")).toBeVisible();
  await expect(page.getByText("failover خودکار", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "لاگ مصرف" }).click();
  await expect(
    page.getByRole("table").getByText("CLAUDE_HAIKU_4_5"),
  ).toBeVisible();

  const shots = process.env.SHOTS_DIR;
  if (shots) {
    const shoot = async (name: string) => {
      await page.waitForTimeout(500);
      await page.screenshot({
        path: `${shots}/${name}.png`,
        scale: "css",
      });
    };
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/developers");
    await expect(page.getByText("Claude Code").first()).toBeVisible();
    await shoot("desktop-quickstart");
    await page.goto("/developers/keys");
    await expect(page.locator('[data-api-key="k2"]')).toBeVisible();
    await shoot("desktop-keys");
    await page.goto("/developers/models");
    await expect(page.getByText("Claude Haiku 4.5")).toBeVisible();
    await shoot("desktop-models");
    await page.goto("/developers/usage");
    await expect(
      page.getByRole("table").getByText("CLAUDE_HAIKU_4_5"),
    ).toBeVisible();
    await shoot("desktop-usage");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/developers");
    await expect(page.getByText("Claude Code").first()).toBeVisible();
    await shoot("mobile-quickstart");
    await page.goto("/developers/keys");
    await expect(page.locator('[data-api-key="k2"]')).toBeVisible();
    await shoot("mobile-keys");
  }
});

const shellWithKeys = async (page: Page, keys: unknown[] = []) => {
  await mockShell(page);
  await mockGatewayReads(page);
  await page.route("**/api/v1/llm-gateway/keys/usage", (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route("**/api/v1/auth/api-tokens**", (route) =>
    route.fulfill({ json: { items: keys, has_next: false } }),
  );
};

test("lists live keys from every page and admits unknown spending", async ({
  page,
}) => {
  await shellWithKeys(page);
  let usageFails = true;
  await page.route("**/api/v1/llm-gateway/keys/usage", (route) =>
    usageFails
      ? route.fulfill({ status: 500, json: { detail: "boom" } })
      : route.fulfill({
          json: [{ token_uuid: "old", today_usdmicro: 1, month_usdmicro: 1 }],
        }),
  );
  await page.route("**/api/v1/auth/api-tokens**", (route) => {
    const offset = new URL(route.request().url()).searchParams.get("offset");
    const expired = {
      ...key("gone", "expired"),
      expires_at: "2020-01-01T00:00:00Z",
    };
    return route.fulfill({
      json:
        offset === "0"
          ? { items: [expired], has_next: true }
          : { items: [key("old", "server")], has_next: false },
    });
  });

  await page.goto("/developers/keys");
  const card = page.locator('[data-api-key="old"]');
  await expect(card).toContainText("—");
  await expect(card.getByRole("progressbar")).toHaveCount(0);
  await expect(page.locator('[data-api-key="gone"]')).toHaveCount(0);
  const retry = page.getByRole("button", { name: "تلاش دوباره" });
  await expect(retry).toBeVisible({ timeout: 15_000 });
  await expect(card).toContainText("—");
  usageFails = false;
  await retry.click();
  await expect(card.getByRole("progressbar")).toBeVisible();
});

test("the create dialog keeps the secret and explains failures", async ({
  page,
}) => {
  await shellWithKeys(page);
  let status = 409;
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/v1/auth/api-tokens", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    if (status !== 201) return route.fulfill({ status, json: {} });
    await held;
    return route.fulfill({
      status,
      json: { ...key("k2", "ci"), token: "test-secret-key" },
    });
  });

  await page.goto("/developers/keys");
  await page.getByRole("button", { name: "ساخت کلید" }).click();
  const dialog = page.getByRole("dialog").filter({ hasText: "کلید" });
  const submit = dialog.getByRole("button", { name: "ساخت کلید" });
  await dialog.getByLabel("نام کلید").fill("ci");
  await submit.click();
  await expect(dialog.getByRole("alert")).toContainText("۲۰");
  status = 400;
  await submit.click();
  await expect(dialog.getByRole("alert")).toContainText("یه بار دیگه");

  status = 201;
  await submit.click();
  await expect(
    dialog.getByRole("button", { name: "در حال ساخت..." }),
  ).toBeDisabled();
  await page.keyboard.press("Escape");
  await page.mouse.click(5, 5);
  await expect(dialog).toBeVisible();
  release();
  await expect(dialog).toContainText("test-secret-key");
  await page.keyboard.press("Escape");
  await page.mouse.click(5, 5);
  await expect(dialog).toContainText("test-secret-key");
  await dialog.getByRole("button", { name: "تمام" }).click();
  await dialog.getByRole("button", { name: "بله، ببند" }).click();
  await expect(dialog).toHaveCount(0);
});

test("removing a key that is already gone says so and refreshes", async ({
  page,
}) => {
  const keys = [key("k1", "laptop")];
  await shellWithKeys(page, keys);
  await page.route("**/api/v1/auth/api-tokens/*", (route) => {
    keys.length = 0;
    return route.fulfill({ status: 404, json: {} });
  });

  await page.goto("/developers/keys");
  await page.getByRole("button", { name: "ابطال کلید" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "ابطال کلید" })
    .click();
  await expect(page.getByText("این کلید دیگه وجود نداره")).toBeVisible();
  await expect(page.locator('[data-api-key="k1"]')).toHaveCount(0);
});
