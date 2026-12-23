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

test("the phone tabs are the studio and the gallery; settings are in the menu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openApp(page, "/");
  const tabs = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await expect(tabs.getByRole("link")).toHaveText(["استودیو", "گالری"]);
  await tabs.getByRole("link", { name: "گالری" }).click();
  await expect(page).toHaveURL(/\/gallery$/);
  await tabs.getByRole("button", { name: "منو" }).click();
  await page.getByRole("link", { name: "تنظیمات" }).click();
  await expect(page).toHaveURL(/\/profile\/settings$/);
  await expect(page.getByRole("button", { name: "برگرد" })).toBeVisible();
});

test("the side menu has the same places", async ({ page }) => {
  await openApp(page, "/");
  const links = page.locator("nav ul a");
  await expect(links).toHaveCount(3);
  for (const href of ["/studio", "/gallery", "/profile"]) {
    await expect(page.locator(`nav ul a[href="${href}"]`)).toBeVisible();
  }
});

test("our own APK can buy: the plans open", async ({ page }) => {
  test.skip(isStore, "a store build sells nothing");
  await openApp(page, "/checkout?plan=some-plan");
  await expect(page).toHaveURL(/\/checkout/);

  await page.goto("/gallery");
  await page.getByRole("button", { name: "اشتراک زیرنویس استودیو" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  // Image and video plans buy nothing this app has.
  await expect(page.getByRole("dialog").getByRole("tab")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "خرید اشتراک" })).toHaveCount(
    0,
  );
});
