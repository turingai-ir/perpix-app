import { expect, test } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const notice = "ویدیوهات رو نگه دار";

test.describe("on an iPhone in the browser", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  });

  test("the video list shows how to keep videos, until closed", async ({
    page,
  }) => {
    await mockStudio(page);
    await page.goto("/studio");
    await page.getByRole("button", { name: "اضافه کردن به صفحهٔ اصلی" }).click();
    await expect(
      page.getByRole("dialog", { name: "نصب روی آیفون" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await page
      .getByRole("status")
      .filter({ hasText: notice })
      .getByRole("button", { name: "بستن" })
      .click();
    await expect(page.getByText(notice)).toBeHidden();
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "ویدیوهای من" }),
    ).toBeVisible();
    await expect(page.getByText(notice)).toBeHidden();
  });
});

test("other devices are not told", async ({ page }) => {
  await mockStudio(page);
  await page.goto("/studio");
  await expect(
    page.getByRole("button", { name: "انتخاب ویدیو" }),
  ).toBeVisible();
  await expect(page.getByText(notice)).toBeHidden();
});
