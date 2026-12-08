import { expect, test, type Page } from "@playwright/test";

import { openTextMenu } from "./support/editor";
import { mockStudio } from "./support/mock-studio";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
test.skip(({ browserName }) => browserName !== "chromium", "needs CDP heap");

const ROUNDS = 10;
const HEAP_LIMIT = 5 * 1024 * 1024;

const counts = (page: Page) =>
  page.evaluate(() =>
    (
      window as unknown as {
        __studioLedger: { counts: () => Record<string, number> };
      }
    ).__studioLedger.counts(),
  );

const heap = async (page: Page) => {
  const session = await page.context().newCDPSession(page);
  await session.send("HeapProfiler.collectGarbage");
  await session.detach();
  return page.evaluate(
    () =>
      (performance as unknown as { memory: { usedJSHeapSize: number } }).memory
        .usedJSHeapSize,
  );
};

const round = async (page: Page) => {
  await page.getByText("پوستر", { exact: true }).click();
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await openTextMenu(page);
  await page.getByRole("textbox", { name: "متن" }).fill("سلام دنیا");
  await page.getByRole("button", { name: "ذخیره متن" }).click();
  await expect(page.getByRole("textbox", { name: "متن" })).toBeHidden();
  await page.getByRole("button", { name: "ذخیره و اشتراک ویدیو" }).click();
  await page.getByRole("button", { name: "آماده‌سازی ویدیو" }).click();
  await page.getByRole("button", { name: "لغو ساخت ویدیو" }).click();
  await page.getByRole("link", { name: "برگشت به ویدیوها" }).click();
  await expect(
    page.getByRole("heading", { name: "ویدیوهای من" }),
  ).toBeVisible();
};

test("opening, exporting and leaving a design ten times leaves nothing held", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await mockStudio(page, [
    { uuid: "a", title: "پوستر", width: 1080, height: 1350 },
  ]);
  await page.goto("/studio");
  // One round first, so what is loaded once (the editor's code, the fonts) is not counted as growth.
  await round(page);
  const before = await heap(page);

  for (let i = 0; i < ROUNDS; i += 1) await round(page);

  await expect.poll(() => page.workers().length).toBe(0);
  const held = await counts(page);
  expect(Object.values(held).every((count) => count === 0)).toBe(true);
  expect((await heap(page)) - before).toBeLessThan(HEAP_LIMIT);
});
