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
});

test("a user sees spending, creates a limited key and removes one", async ({
  page,
}) => {
  await mockShell(page);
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
    if (request.method() === "DELETE") {
      keys = keys.filter((k) => !request.url().endsWith(k.uuid));
      return route.fulfill({ status: 204 });
    }
    return route.fulfill({ json: { items: keys, has_next: false } });
  });

  await page.goto("/profile/api-keys");
  const laptop = page.locator('[data-api-key="k1"]');
  await expect(laptop).toContainText("laptop");
  await expect(laptop.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "250000",
  );

  await page.getByRole("button", { name: "ساخت کلید" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("نام کلید").fill("ci");
  await dialog.getByLabel(/سقف مصرف روزانه/).fill("۵۰۰");
  await dialog.getByRole("button", { name: "ساخت کلید" }).click();
  await expect(dialog).toContainText("test-secret-key");
  expect(sent).toMatchObject({
    name: "ci",
    scopes: ["llm_gateway:write"],
    daily_limit_usdmicro: 500_000,
  });
  await dialog.getByRole("button", { name: "تمام" }).click();
  await expect(page.locator('[data-api-key="k2"]')).toBeVisible();

  await laptop.getByRole("button", { name: "حذف کلید" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "حذف کلید" })
    .click();
  await expect(laptop).toHaveCount(0);

  const shots = process.env.SHOTS_DIR;
  if (shots) {
    const shoot = (name: string) =>
      page.screenshot({
        path: `${shots}/${name}.jpg`,
        type: "jpeg",
        quality: 25,
        scale: "css",
      });
    await shoot("d");
    // Reload at phone size: resizing an open desktop page leaves the sidebar open.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(page.locator('[data-api-key="k2"]')).toBeVisible();
    await shoot("m");
  }
});

const shellWithKeys = async (page: Page, keys: unknown[] = []) => {
  await mockShell(page);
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

  await page.goto("/profile/api-keys");
  const card = page.locator('[data-api-key="old"]');
  await expect(card).toContainText("—");
  await expect(card.getByRole("progressbar")).toHaveCount(0);
  await expect(page.locator('[data-api-key="gone"]')).toHaveCount(0);
  // The query retries a few times by itself before it reports the failure.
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

  await page.goto("/profile/api-keys");
  await page.getByRole("button", { name: "ساخت کلید" }).click();
  const dialog = page.getByRole("dialog").filter({ hasText: "کلید" });
  const submit = dialog.getByRole("button", { name: "ساخت کلید" });
  await dialog.getByLabel("نام کلید").fill("ci");
  await submit.click();
  await expect(dialog.getByRole("alert")).toContainText("۲۰");
  status = 400;
  await submit.click();
  await expect(dialog.getByRole("alert")).toContainText("دوباره تلاش کنید");

  status = 201;
  await submit.click();
  await expect(submit).toBeDisabled();
  await page.keyboard.press("Escape");
  await page.mouse.click(5, 5);
  await expect(dialog).toBeVisible();
  release();
  await expect(dialog).toContainText("test-secret-key");
  await page.keyboard.press("Escape");
  await page.mouse.click(5, 5);
  await expect(dialog).toContainText("test-secret-key");
  await dialog.getByRole("button", { name: "تمام" }).click();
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

  await page.goto("/profile/api-keys");
  await page.getByRole("button", { name: "حذف کلید" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "حذف کلید" })
    .click();
  await expect(page.getByText("این کلید دیگر وجود ندارد")).toBeVisible();
  await expect(page.locator('[data-api-key="k1"]')).toHaveCount(0);
});
