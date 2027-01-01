import { expect, test, type Page } from "@playwright/test";

import {
  mockAnonymousSession,
  mockAuthenticatedSession,
} from "../../../../__tests__/support/auth-session";
import { mockAppShellApis } from "../../auth/_tests/support";

// Bazaar and Myket reject an app that breaks any of these (docs/ANDROID_STORES.md).
test.skip(
  !process.env.VITE_APP_STORE,
  "needs a dev server started with VITE_APP_STORE=bazaar",
);

const openApp = async (page: Page, path: string) => {
  await mockAuthenticatedSession(page);
  await mockAppShellApis(page);
  await page.goto(path);
};

test("shows the whole privacy policy inside the app before the phone number is sent", async ({
  page,
}) => {
  await mockAnonymousSession(page);
  await page.goto("/auth/login");
  await page.getByRole("button", { name: "سیاست حریم خصوصی" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("اطلاعاتی که جمع‌آوری می‌کنیم");
  await expect(dialog).toContainText(
    process.env.VITE_APP_SUPPORT_EMAIL?.trim() || "app.perpixai@gmail.com",
  );
  await expect(page).toHaveURL(/\/auth\/login/);
});

test("offers nothing to buy and no messenger or API section", async ({
  page,
}) => {
  await openApp(page, "/");
  await expect(page.getByRole("region", { name: "اشتراک من" })).toBeVisible();
  await expect(page.locator('a[href^="/developers"]')).toHaveCount(0);
  await expect(page.locator('a[href*="t.me"]')).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /شارژ|خرید|ارتقا|تمدید|اشتراک/ }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "ایمیل پشتیبانی" }),
  ).toBeVisible();
});

for (const path of ["/profile", "/profile/payments"]) {
  test(`${path} offers nothing to buy`, async ({ page }) => {
    await openApp(page, path);
    await expect(page.getByRole("link", { name: "پرداخت‌ها" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /پلن|شارژ|خرید|ارتقا|تمدید/ }),
    ).toHaveCount(0);
  });
}

for (const path of ["/checkout", "/payment/verify/some-payment"]) {
  test(`${path} leads to the studio`, async ({ page }) => {
    await openApp(page, path);
    await expect(page).toHaveURL("http://localhost:5173/studio");
  });
}
