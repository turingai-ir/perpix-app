import { expect, test, type Page } from "@playwright/test";

import { mockAuthenticatedSession } from "../../../../__tests__/support/auth-session";
import { mockAppShellApis } from "../../../features/auth/_tests/support";

// The Android app (docs/EDITIONS.md).
const isStore = Boolean(process.env.VITE_APP_STORE);
test.skip(
  process.env.VITE_APP_EDITION !== "studio" && !isStore,
  "needs a dev server started with VITE_APP_EDITION=studio",
);

const openApp = async (page: Page, path: string) => {
  await mockAuthenticatedSession(page);
  await mockAppShellApis(page);
  await page.goto(path);
};

for (const path of [
  "/",
  "/generation/image",
  "/generation/video/some-chat",
  "/developers",
  "/api",
  "/design-preview",
]) {
  test(`${path} leads to the studio`, async ({ page }) => {
    await openApp(page, path);
    await expect(page).toHaveURL("http://localhost:5173/studio");
  });
}

test("the phone tabs are the videos and the account, with no menu behind them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openApp(page, "/");
  const tabs = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await expect(tabs.getByRole("link")).toHaveText(["ویدیوهای من", "حساب من"]);
  await expect(tabs.getByRole("button")).toHaveCount(0);
  await tabs.getByRole("link", { name: "حساب من" }).click();
  await expect(page).toHaveURL(/\/profile\/settings$/);
  // What the menu held is on the account page.
  await expect(page.getByRole("button", { name: "خروج" })).toBeVisible();
  await expect(page.getByText("کیف پول")).toHaveCount(0);
});

for (const [path, target] of [
  ["/gallery", /\/studio$/],
  ["/profile/wallet-transactions", /\/profile\/settings$/],
  ["/profile/preferences", /\/profile\/settings$/],
] as const) {
  test(`${path}, which this app does not have, leads to a page it has`, async ({
    page,
  }) => {
    await openApp(page, path);
    await expect(page).toHaveURL(target);
  });
}

test("the side menu has the same places", async ({ page }) => {
  await openApp(page, "/");
  const links = page.locator("nav ul a");
  await expect(links).toHaveCount(2);
  await expect(links).toHaveText(["ویدیوهای من", "حساب من"]);
});

test("our own APK can buy: the plans open", async ({ page }) => {
  test.skip(isStore, "a store build sells nothing");
  await openApp(page, "/checkout?plan=some-plan");
  await expect(page).toHaveURL(/\/checkout/);

  await page.goto("/studio");
  await page.getByRole("button", { name: "پلن‌های زیرنویس" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  // Image and video plans buy nothing this app has.
  await expect(page.getByRole("dialog").getByRole("tab")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "خرید اشتراک" })).toHaveCount(
    0,
  );
});
