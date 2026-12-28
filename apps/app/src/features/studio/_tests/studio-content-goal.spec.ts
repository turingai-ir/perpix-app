import { expect, test } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "9b3e4ca0-6d9f-4a4c-9e5b-3c4d5e6f7099";

test("asks content goal once, syncs via settings API, reorders Add tools without hiding any, and can change later in settings", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const patches: Array<{ preferences?: Record<string, unknown> }> = [];
  let remotePrefs: Record<string, unknown> = {};

  await mockStudio(page, [
    { uuid: DESIGN_ID, title: "نمونه", width: 1080, height: 1920 },
  ]);
  await page.route("**/api/v1/studio/settings", async (route) => {
    if (route.request().method() === "PATCH") {
      const body = route.request().postDataJSON() as {
        preferences?: Record<string, unknown>;
      };
      patches.push(body);
      if (body.preferences) remotePrefs = body.preferences;
      await route.fulfill({ json: { brand: null, preferences: remotePrefs } });
      return;
    }
    await route.fulfill({ json: { brand: null, preferences: remotePrefs } });
  });

  // 1. First time in "new video" panel: asks once (non-blocking)
  await page.goto("/studio");
  await page.getByRole("button", { name: "ویدیوی جدید" }).click();
  const createDialog = page.getByRole("dialog");
  await expect(createDialog.getByText("بیشتر چه ویدیویی می‌سازی؟")).toBeVisible();

  await createDialog
    .getByRole("button", { name: "فروش و معرفی محصول" })
    .click();

  await expect
    .poll(() => patches.at(-1)?.preferences?.contentGoal)
    .toBe("shop");
  await expect(createDialog.getByText("بیشتر چه ویدیویی می‌سازی؟")).toHaveCount(
    0,
  );
  await page.keyboard.press("Escape");
  await expect(createDialog).toBeHidden();

  // 2. Open design editor: Add tools puts brand & price card first, keeping all 6 tools
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await page.getByRole("button", { name: "افزودن", exact: true }).click();
  const addDialog = page.getByRole("dialog");
  const shopLabels = (
    await addDialog.getByRole("button").allTextContents()
  ).filter(Boolean);
  expect(shopLabels.slice(0, 2)).toEqual(["آماده‌ی فروش", "کارت قیمت"]);
  expect(shopLabels).toHaveLength(6);

  // 3. Change later in Studio settings back to creator mode
  await page.goto("/studio");
  await page.getByRole("button", { name: "تنظیمات استودیو" }).click();
  const settingsDialog = page.getByRole("dialog", { name: "تنظیمات استودیو" });
  await settingsDialog
    .getByRole("button", { name: "حرف‌زدنی و آموزشی" })
    .click();
  await expect
    .poll(() => patches.at(-1)?.preferences?.contentGoal)
    .toBe("creator");
  await page.keyboard.press("Escape");
  await expect(settingsDialog).toBeHidden();

  // 4. Add tools now puts video first while keeping brand & price card available
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await page.getByRole("button", { name: "افزودن", exact: true }).click();
  const creatorLabels = (
    await page.getByRole("dialog").getByRole("button").allTextContents()
  ).filter(Boolean);
  expect(creatorLabels[0]).toBe("ویدیو");
  expect(creatorLabels).toContain("آماده‌ی فروش");
  expect(creatorLabels).toContain("کارت قیمت");
  expect(creatorLabels).toHaveLength(6);
});
