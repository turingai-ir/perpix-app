import { fileURLToPath } from "node:url";

import { expect, test } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";
const CLIP = fileURLToPath(new URL("./fixtures/clip-8s.mp4", import.meta.url));

declare global {
  interface Window {
    shared?: Array<{ name: string; type: string; size: number }>;
  }
}

test("on a phone a finished video opens the share sheet, from which it is saved to Photos", async ({
  page,
}) => {
  // A phone: a coarse pointer and a share sheet that takes files.
  await page.addInitScript(() => {
    const matchMedia = window.matchMedia.bind(window);
    window.matchMedia = (query: string) =>
      query === "(pointer: coarse)"
        ? ({ ...matchMedia(query), matches: true } as MediaQueryList)
        : matchMedia(query);
    navigator.canShare = () => true;
    navigator.share = async (data?: ShareData) => {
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

  let downloaded = false;
  page.on("download", () => {
    downloaded = true;
  });
  await page.getByRole("button", { name: "ذخیره و اشتراک ویدیو" }).click();
  await page.getByRole("button", { name: "آماده‌سازی ویدیو" }).click();
  await page
    .getByRole("button", { name: "اشتراک‌گذاری" })
    .click({ timeout: 60_000 });

  await expect
    .poll(() => page.evaluate(() => window.shared))
    .toEqual([
      expect.objectContaining({ name: "ویدیو.mp4", type: "video/mp4" }),
    ]);
  const [file] = (await page.evaluate(() => window.shared)) ?? [];
  expect(file?.size).toBeGreaterThan(10_000);
  expect(downloaded).toBe(false);
});
