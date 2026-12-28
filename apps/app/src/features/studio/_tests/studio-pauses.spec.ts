import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";
/** Three sentences in 14 seconds, with about 2.4 seconds of quiet after each. */
const SPEECH = fileURLToPath(
  new URL("./fixtures/speech-pauses.mp4", import.meta.url),
);
const NO_SPEECH = fileURLToPath(
  new URL("./fixtures/clip-8s.mp4", import.meta.url),
);

interface SavedVideo {
  start: number;
  duration: number;
  skips?: Array<[number, number]>;
}

const videoOf = (document: unknown) =>
  (document as { objects?: SavedVideo[] } | undefined)?.objects?.[0];

const openWithVideo = async (page: Page, clip: string) => {
  const studio = await mockStudio(page, [
    { uuid: DESIGN_ID, title: "ویدیو", width: 1080, height: 1350 },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await page.getByTestId("video-file-input").setInputFiles(clip);
  return studio;
};

const dockButton = (page: Page) =>
  page.getByRole("button", { name: "کوتاه کن", exact: true });

/** Opens the panel and waits until the sound has been heard. */
const openPauses = async (page: Page) => {
  await dockButton(page).click();
  const panel = page.getByRole("dialog");
  await expect(panel.getByRole("status")).toBeVisible({ timeout: 60_000 });
  return panel;
};

test.setTimeout(120_000);

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
});

test("the pauses are found, left out, kept with the design and put back", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const { saved } = await openWithVideo(page, SPEECH);
  await expect(dockButton(page)).toHaveAttribute("aria-pressed", "false");

  // Every tool of the dock still has room for its whole name on a small phone.
  const cut = await page
    .getByRole("toolbar")
    .last()
    .getByRole("button")
    .evaluateAll((buttons) =>
      buttons
        .filter((button) => button.scrollWidth > button.clientWidth + 1)
        .map((button) => button.textContent),
    );
  expect(cut).toEqual([]);

  const panel = await openPauses(page);
  await expect(panel.getByText(/۳ مکث/)).toBeVisible();
  // Nothing is cut before it is asked for.
  expect(videoOf(saved.at(-1)?.document)?.skips ?? []).toHaveLength(0);
  await panel.getByRole("button", { name: "تمیز کن" }).click();

  await expect(dockButton(page)).toHaveAttribute("aria-pressed", "true");
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.skips?.length ?? 0)
    .toBeGreaterThan(0);
  const shorter = videoOf(saved.at(-1)?.document)!;
  expect(shorter.duration).toBeGreaterThan(7);
  expect(shorter.duration).toBeLessThan(9.5);
  // What is left out is inside the quiet parts, never in a sentence.
  const quiet = [
    [2.6, 5.25],
    [7.25, 9.75],
    [11.5, 14.1],
  ] as const;
  for (const [from, to] of shorter.skips!) {
    expect(quiet.some(([start, end]) => from >= start && to <= end)).toBe(true);
  }

  // It says so when it is opened again, and one press puts everything back.
  const again = await openPauses(page);
  await expect(
    again.getByText("برش هوشمند روی این ویدیو اعمال شده"),
  ).toBeVisible();
  await again.getByRole("button", { name: "برگشت مکث‌ها" }).click();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.duration ?? 0)
    .toBeGreaterThan(13.8);
  expect(videoOf(saved.at(-1)?.document)?.skips ?? []).toHaveLength(0);
});

test("a video nobody speaks in is left as it is, and that is said", async ({
  page,
}) => {
  await openWithVideo(page, NO_SPEECH);
  const panel = await openPauses(page);
  await expect(panel.getByText("حرف زدنی پیدا نشد")).toBeVisible();
  await expect(panel.getByRole("button", { name: "تمیز کن" })).toHaveCount(0);
  await expect(
    panel.getByRole("button", { name: /بازبینی تپق‌ها/ }),
  ).toHaveCount(0);
});

test("the exported video is shorter and has no long quiet part between the sentences", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("studio-v2:export-quality", "low"),
  );
  const { saved } = await openWithVideo(page, SPEECH);
  const panel = await openPauses(page);
  await panel.getByRole("button", { name: "تمیز کن" }).click();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.skips?.length ?? 0)
    .toBeGreaterThan(0);
  const { duration } = videoOf(saved.at(-1)?.document)!;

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
  if (process.env.KEEP_EXPORT) await download.saveAs(process.env.KEEP_EXPORT);
  const heard = await page.evaluate(
    async (data) => {
      const context = new OfflineAudioContext(1, 1, 48_000);
      const sound = await context.decodeAudioData(new Uint8Array(data).buffer);
      const samples = sound.getChannelData(0);
      const frame = 480;
      const loud: number[] = [];
      for (let at = 0; at + frame <= samples.length; at += frame) {
        let sum = 0;
        for (let i = at; i < at + frame; i += 1) sum += samples[i]! ** 2;
        if (Math.sqrt(sum / frame) > 0.01) loud.push(at / 48_000);
      }
      const gaps = loud.slice(1).map((time, index) => time - loud[index]!);
      return {
        duration: sound.duration,
        longestQuiet: Math.max(...gaps),
        lastSound: loud.at(-1)!,
      };
    },
    [...readFileSync(path)],
  );
  expect(Math.abs(heard.duration - duration)).toBeLessThan(0.2);
  expect(heard.longestQuiet).toBeLessThan(0.8);
  // The last sentence is there to its end.
  expect(heard.lastSound).toBeGreaterThan(duration - 1);
});
