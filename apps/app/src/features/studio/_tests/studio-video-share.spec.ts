import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";
const CLIP = fileURLToPath(new URL("./fixtures/clip-8s.mp4", import.meta.url));

declare global {
  interface Window {
    shared?: Array<{ name: string; type: string; size: number }>;
    closeShareSheet?: boolean;
  }
}

const openFinishedVideo = async (page: Page) => {
  // A phone: a coarse pointer and a share sheet that takes files.
  await page.addInitScript(() => {
    const matchMedia = window.matchMedia.bind(window);
    window.matchMedia = (query: string) =>
      query === "(pointer: coarse)"
        ? ({ ...matchMedia(query), matches: true } as MediaQueryList)
        : matchMedia(query);
    navigator.canShare = () => true;
    navigator.share = async (data?: ShareData) => {
      if (window.closeShareSheet)
        throw new DOMException("closed", "AbortError");
      window.shared = (data?.files ?? []).map(({ name, type, size }) => ({
        name,
        type,
        size,
      }));
    };
  });
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
  await mockStudio(page, [
    { uuid: DESIGN_ID, title: "ویدیو", width: 1080, height: 1350 },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await page.getByTestId("video-file-input").setInputFiles(CLIP);
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  await page.getByRole("button", { name: "ساخت خروجی" }).click();
  const ready = page.getByRole("dialog", { name: "ویدیوت آماده‌ست" });
  await expect(ready).toBeVisible({ timeout: 60_000 });
  return ready;
};

test("on a phone a finished video opens the share sheet, from which it is saved to Photos", async ({
  page,
}) => {
  const ready = await openFinishedVideo(page);
  let downloaded = false;
  page.on("download", () => {
    downloaded = true;
  });
  await ready.getByRole("button", { name: "اشتراک‌گذاری" }).click();

  await expect
    .poll(() => page.evaluate(() => window.shared))
    .toEqual([
      expect.objectContaining({ name: "ویدیو.mp4", type: "video/mp4" }),
    ]);
  const [file] = (await page.evaluate(() => window.shared)) ?? [];
  expect(file?.size).toBeGreaterThan(10_000);
  expect(downloaded).toBe(false);
  // It left: the panel has nothing more to offer.
  await expect(ready).toBeHidden();
});

test("a finished video stays while its share sheet is only closed, and goes once it is saved", async ({
  page,
}) => {
  const ready = await openFinishedVideo(page);
  await page.evaluate(() => {
    window.closeShareSheet = true;
  });
  const share = ready.getByRole("button", { name: "اشتراک‌گذاری" });
  await share.click();
  await expect(share).toBeEnabled();
  await expect(ready).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    ready.getByRole("button", { name: "ذخیره در گوشی" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("ویدیو.mp4");
  await expect(ready).toBeHidden();
  // Neither is the export panel left behind it.
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
