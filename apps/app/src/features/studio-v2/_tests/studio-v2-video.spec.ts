import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { mockStudio, type MockDesign } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";
const CLIP = fileURLToPath(new URL("./fixtures/clip-8s.webm", import.meta.url));
const CLIP_SIZE = statSync(CLIP).size;

const design = (document?: Record<string, unknown>): MockDesign => ({
  uuid: DESIGN_ID,
  title: "ویدیو",
  width: 1080,
  height: 1350,
  document,
});

const openEditor = async (page: Page, document?: Record<string, unknown>) => {
  const studio = await mockStudio(page, [design(document)]);
  await page.goto(`/studio-v2/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  return studio;
};

const addVideo = async (page: Page) => {
  await page.getByRole("button", { name: "المان‌ها" }).click();
  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await page.getByTestId("video-file-input").setInputFiles(CLIP);
};

/** The size of a file the design keeps in OPFS, or null when it is not there. */
const keptSize = (page: Page, mediaId: string) =>
  page.evaluate(
    async ([designId, name]) => {
      try {
        const root = await navigator.storage.getDirectory();
        const designs = await root.getDirectoryHandle("designs");
        const folder = await designs.getDirectoryHandle(designId!);
        const media = await folder.getDirectoryHandle("media");
        return (await (await media.getFileHandle(name!)).getFile()).size;
      } catch {
        return null;
      }
    },
    [DESIGN_ID, mediaId],
  );

test.beforeEach(async ({ page }) => {
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
});

test("a video from the device is kept on it, never uploaded, and makes the design as long as it is", async ({
  page,
}) => {
  const uploads: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET" && request.url().includes("file-manager")) {
      uploads.push(request.url());
    }
  });
  const { saved } = await openEditor(page);

  await addVideo(page);

  // The status reads "saved" before the first save too: wait for the save itself.
  await expect.poll(() => saved.length).toBeGreaterThan(0);
  const document = saved.at(-1)?.document as {
    duration: number;
    objects: Array<Record<string, unknown>>;
  };
  expect(document.duration).toBe(8);
  expect(document.objects).toHaveLength(1);
  expect(document.objects[0]).toMatchObject({
    kind: "video",
    source: { kind: "local", name: "clip-8s.webm", size: CLIP_SIZE },
    start: 0,
    duration: 8,
    offset: 0,
    hasAudio: true,
    width: 1080,
    height: 607.5,
  });
  expect(await keptSize(page, String(document.objects[0]?.mediaId))).toBe(
    CLIP_SIZE,
  );
  expect(uploads).toEqual([]);
});

test("a video whose file this device no longer has is picked again, and plays from there on", async ({
  page,
}) => {
  await openEditor(page, {
    duration: 8,
    objects: [
      {
        id: "v1",
        kind: "video",
        source: {
          kind: "local",
          name: "clip-8s.webm",
          size: CLIP_SIZE,
          lastModified: 0,
        },
        mediaId: "m1",
        mediaDuration: 8,
        offset: 0,
        hasAudio: true,
        volume: 1,
        x: 540,
        y: 675,
        width: 1080,
        height: 607.5,
        rotation: 0,
        start: 0,
        duration: 8,
      },
    ],
  });

  await page.getByRole("figure").click();
  const relink = page.getByRole("button", { name: "انتخاب دوباره فایل" });
  await expect(relink).toBeVisible();

  await page.getByTestId("video-relink-input").setInputFiles(CLIP);

  await expect(relink).toBeHidden();
  expect(await keptSize(page, "m1")).toBe(CLIP_SIZE);
  await expect(page.getByRole("button", { name: "بی‌صدا" })).toBeVisible();
});

test("an export of a design with a video has the video's sound", async ({
  page,
}) => {
  await openEditor(page);
  await addVideo(page);
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "خروجی ویدیو" }).click();
  const file = await (await download).path();
  const bytes = [...readFileSync(file)];

  const tracks = await page.evaluate(async (data) => {
    const { openVideo } = await import(
      "/src/features/studio-v2/services/video-probe.ts"
    );
    const input = openVideo(new Blob([new Uint8Array(data)]));
    return {
      video: !!(await input.getPrimaryVideoTrack()),
      audio: !!(await input.getPrimaryAudioTrack()),
      duration: await input.computeDuration(),
    };
  }, bytes);
  expect(tracks.video).toBe(true);
  expect(tracks.audio).toBe(true);
  expect(tracks.duration).toBeGreaterThan(7.5);
});
