import { expect, test } from "@playwright/test";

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
