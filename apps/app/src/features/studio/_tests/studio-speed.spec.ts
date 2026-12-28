import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "7a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d";
const CLIP_8S = fileURLToPath(
  new URL("./fixtures/clip-8s.mp4", import.meta.url),
);
const SPEECH = fileURLToPath(
  new URL("./fixtures/speech-pauses.mp4", import.meta.url),
);

interface SavedObject {
  kind: string;
  duration: number;
  speed?: number;
  skips?: Array<[number, number]>;
}

const videoOf = (document: unknown) =>
  (document as { objects?: SavedObject[] } | undefined)?.objects?.find(
    (object) => object.kind === "video",
  );

const openWithVideo = async (page: Page, clip: string) => {
  const studio = await mockStudio(page, [
    { uuid: DESIGN_ID, title: "سرعت", width: 1080, height: 1350 },
  ]);
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await page.getByTestId("video-file-input").setInputFiles(clip);
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  return studio;
};

const exportAndMeasureAudio = async (page: Page) => {
  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  await page.getByRole("button", { name: "ساخت خروجی" }).click();
  await expect(page.getByTestId("export-preview")).toBeVisible({
    timeout: 90_000,
  });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /ذخیره در گوشی|دانلود ویدیو/ }).click(),
  ]);
  const path = await download.path();
  return page.evaluate(
    async (data) => {
      const context = new OfflineAudioContext(1, 1, 48_000);
      const sound = await context.decodeAudioData(new Uint8Array(data).buffer);
      const samples = sound.getChannelData(0);
      let energy = 0;
      for (let i = 0; i < samples.length; i += 1) energy += samples[i]! ** 2;
      return {
        duration: sound.duration,
        rms: Math.sqrt(energy / Math.max(1, samples.length)),
      };
    },
    [...readFileSync(path)],
  );
};

test.setTimeout(150_000);

test("setting clip speed to 2x halves duration, exports shorter audible video, and undo restores 1x", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("studio-v2:export-quality", "low"),
  );
  const { saved } = await openWithVideo(page, CLIP_8S);

  await page.getByRole("button", { name: "ویرایش", exact: true }).click();
  const speedGroup = page.getByRole("group", { name: "سرعت ویدیو" });
  await expect(speedGroup).toBeVisible();
  await speedGroup.getByRole("button", { name: "۲×" }).click();

  await expect.poll(() => videoOf(saved.at(-1)?.document)?.speed).toBe(2);
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.duration)
    .toBeCloseTo(4, 1);

  await page.keyboard.press("Escape");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const heard = await exportAndMeasureAudio(page);
  expect(Math.abs(heard.duration - 4)).toBeLessThan(0.25);
  expect(heard.rms).toBeGreaterThan(0.01);

  await page.getByRole("button", { name: "برگرداندن" }).click();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.speed)
    .toBeUndefined();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.duration)
    .toBeCloseTo(8, 1);
});

test("setting clip speed to 0.5x doubles exported video duration with sound", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("studio-v2:export-quality", "low"),
  );
  const { saved } = await openWithVideo(page, CLIP_8S);

  await page.getByRole("button", { name: "ویرایش", exact: true }).click();
  await page
    .getByRole("group", { name: "سرعت ویدیو" })
    .getByRole("button", { name: "۰٫۵×" })
    .click();

  await expect.poll(() => videoOf(saved.at(-1)?.document)?.speed).toBe(0.5);
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.duration)
    .toBeCloseTo(16, 1);

  await page.keyboard.press("Escape");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const heard = await exportAndMeasureAudio(page);
  expect(Math.abs(heard.duration - 16)).toBeLessThan(0.3);
  expect(heard.rms).toBeGreaterThan(0.01);
});

test("combining pause trimming with 1.5x speed exports matching shortened duration", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("studio-v2:export-quality", "low"),
  );
  const { saved } = await openWithVideo(page, SPEECH);

  // First trim pauses with smart trim
  await page.getByRole("button", { name: "برش AI", exact: true }).click();
  const panel = page.getByRole("dialog");
  await expect(panel.getByRole("status")).toBeVisible({ timeout: 60_000 });
  await panel.getByRole("button", { name: "تمیز کن" }).click();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.skips?.length ?? 0)
    .toBeGreaterThan(0);
  const trimmedDuration = videoOf(saved.at(-1)?.document)!.duration;

  // Then speed up to 1.5x
  await page.getByRole("button", { name: "ویرایش", exact: true }).click();
  await page
    .getByRole("group", { name: "سرعت ویدیو" })
    .getByRole("button", { name: "۱٫۵×" })
    .click();
  await expect.poll(() => videoOf(saved.at(-1)?.document)?.speed).toBe(1.5);
  const finalDuration = videoOf(saved.at(-1)?.document)!.duration;
  expect(finalDuration).toBeLessThan(trimmedDuration * 0.75);
  expect(finalDuration).toBeGreaterThan(trimmedDuration * 0.58);

  await page.keyboard.press("Escape");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const heard = await exportAndMeasureAudio(page);
  expect(Math.abs(heard.duration - finalDuration)).toBeLessThan(0.3);
  expect(heard.rms).toBeGreaterThan(0.01);
});
