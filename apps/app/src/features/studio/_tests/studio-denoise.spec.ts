import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";
const CLIP = fileURLToPath(new URL("./fixtures/clip-8s.mp4", import.meta.url));

const STEREO = fileURLToPath(
  new URL("./fixtures/clip-8s-stereo.mp4", import.meta.url),
);

const openWithVideo = async (page: Page, clip = CLIP) => {
  const studio = await mockStudio(page, [
    { uuid: DESIGN_ID, title: "ویدیو", width: 1080, height: 1350 },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await page.getByTestId("video-file-input").setInputFiles(clip);
  return studio;
};

/** Opens the AI noise remover from the dock, makes the sound clean, and waits until it says so. */
const makeClean = async (page: Page) => {
  await page.getByRole("button", { name: "حذف نویز صدا" }).click();
  await page.getByRole("button", { name: "شروع حذف نویز" }).click();
  await expect(page.getByText("نویز صدای این ویدیو گرفته شده.")).toBeVisible({
    timeout: 60_000,
  });
};

/** What the clean sound the design keeps is: its tracks and length, or null when it is not there. */
const keptClean = (page: Page, mediaId: string) =>
  page.evaluate(
    async ([designId, name]) => {
      try {
        const root = await navigator.storage.getDirectory();
        const designs = await root.getDirectoryHandle("designs");
        const folder = await designs.getDirectoryHandle(designId!);
        const kind = await folder.getDirectoryHandle("denoised");
        const file = await (await kind.getFileHandle(name!)).getFile();
        const { openVideo } =
          await import("/src/features/studio/services/video-probe.ts");
        const input = openVideo(file);
        return {
          video: !!(await input.getPrimaryVideoTrack()),
          audio: !!(await input.getPrimaryAudioTrack()),
          duration: await input.computeDuration(),
        };
      } catch {
        return null;
      }
    },
    [DESIGN_ID, mediaId],
  );

/** Whether the first object of a saved document asks for its sound without noise. */
const denoiseOf = (document: unknown): boolean | undefined =>
  (document as { objects?: Array<{ denoise?: boolean }> } | undefined)
    ?.objects?.[0]?.denoise;

test.setTimeout(120_000);

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
});

test("the AI noise remover is on the main dock and fits it on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openWithVideo(page);
  const button = page.getByRole("button", { name: "حذف نویز صدا" });
  await expect(button).toBeVisible();
  await expect(button).toContainText("حذف نویز");
  await expect(button).toHaveAttribute("aria-pressed", "false");
  // Nothing of the dock is pushed out of sight.
  const toolbar = page.getByRole("toolbar").last();
  const fits = await toolbar.evaluate(
    (el) => el.scrollWidth <= el.clientWidth + 1,
  );
  expect(fits).toBe(true);
});

test("the panel says what it does before anything starts, then makes a clean sound as long as the video and lets the user go back", async ({
  page,
}) => {
  const { saved } = await openWithVideo(page);
  await page.getByRole("button", { name: "حذف نویز صدا" }).click();
  // Nothing starts by itself: what it does is told first.
  await expect(
    page.getByRole("button", { name: "شروع حذف نویز" }),
  ).toBeVisible();
  expect(denoiseOf(saved.at(-1)?.document)).not.toBe(true);

  await page.getByRole("button", { name: "شروع حذف نویز" }).click();
  await expect(page.getByText("نویز صدای این ویدیو گرفته شده.")).toBeVisible({
    timeout: 60_000,
  });
  await expect(page.getByText("زیرنویس خودکار از روی صدای اصلی")).toBeVisible();

  await expect.poll(() => denoiseOf(saved.at(-1)?.document)).toBe(true);
  const document = saved.at(-1)?.document as
    | { objects: Array<{ mediaId: string }> }
    | undefined;
  const mediaId = String(document?.objects[0]?.mediaId);
  const clean = await keptClean(page, mediaId);
  expect(clean).toMatchObject({ video: false, audio: true });
  // The sound runs with the picture: the same length, to a frame or two.
  expect(Math.abs((clean?.duration ?? 0) - 8)).toBeLessThan(0.15);

  // The dock shows that it is on; A/B comparison toggles instantly without deleting the clean sound.
  await page.getByRole("button", { name: "تمام" }).click();
  const button = page.getByRole("button", { name: "حذف نویز صدا" });
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await button.click();
  await page.getByRole("button", { name: "صدای اصلی", exact: true }).click();
  await expect.poll(() => denoiseOf(saved.at(-1)?.document)).toBe(false);
  await page.getByRole("button", { name: "بدون نویز" }).click();
  await expect.poll(() => denoiseOf(saved.at(-1)?.document)).toBe(true);
  await page.getByRole("button", { name: "برگشت به صدای اصلی" }).click();
  await expect.poll(() => denoiseOf(saved.at(-1)?.document)).toBe(false);
  expect(await keptClean(page, mediaId)).not.toBeNull();
});

test("the two channels of a stereo recording are cleaned side by side, as long as the video", async ({
  page,
}) => {
  const { saved } = await openWithVideo(page, STEREO);
  const threads: string[] = [];
  page.on("worker", (worker) => threads.push(worker.url()));
  await makeClean(page);
  await expect.poll(() => denoiseOf(saved.at(-1)?.document)).toBe(true);
  const document = saved.at(-1)?.document as
    | { objects: Array<{ mediaId: string }> }
    | undefined;
  const clean = await keptClean(page, String(document?.objects[0]?.mediaId));
  expect(Math.abs((clean?.duration ?? 0) - 8)).toBeLessThan(0.15);
  expect(threads.filter((url) => url.includes("denoise-channel"))).toHaveLength(
    2,
  );
});

test("an export of a video whose noise is taken out still has its sound", async ({
  page,
}) => {
  await openWithVideo(page);
  await makeClean(page);
  await page.getByRole("button", { name: "تمام" }).click();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const ready = page.getByTestId("export-preview");
  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  await page.getByRole("button", { name: "ساخت خروجی" }).click();
  await expect(ready).toBeVisible({ timeout: 90_000 });
  const [saved] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /ذخیره در گوشی|دانلود ویدیو/ }).click(),
  ]);
  const bytes = [...readFileSync((await saved.path())!)];

  const tracks = await page.evaluate(async (data) => {
    const { openVideo } =
      await import("/src/features/studio/services/video-probe.ts");
    const input = openVideo(new Blob([new Uint8Array(data)]));
    return {
      video: !!(await input.getPrimaryVideoTrack()),
      audio: !!(await input.getPrimaryAudioTrack()),
      duration: await input.computeDuration(),
    };
  }, bytes);
  expect(tracks).toMatchObject({ video: true, audio: true });
  expect(tracks.duration).toBeGreaterThan(7.5);
});
