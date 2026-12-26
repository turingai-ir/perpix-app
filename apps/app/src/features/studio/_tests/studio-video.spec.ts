import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { openEditTools, openTimeline } from "./support/editor";
import { mockStudio, type MockDesign } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";
const CLIP = fileURLToPath(new URL("./fixtures/clip-8s.mp4", import.meta.url));
const CLIP_SIZE = statSync(CLIP).size;

const design = (document?: Record<string, unknown>): MockDesign => ({
  uuid: DESIGN_ID,
  title: "ویدیو",
  width: 1080,
  height: 1350,
  document,
});

const openEditor = async (
  page: Page,
  document?: Record<string, unknown>,
  query = "",
) => {
  const studio = await mockStudio(page, [design(document)]);
  await page.goto(`/studio/${DESIGN_ID}${query}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  return studio;
};

const addVideo = async (page: Page) => {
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

/**
 * Playwright's WebKit runs without a profile on disk, where OPFS refuses writes, as Safari does in a private
 * window: the video is then kept only for the visit, and the user is told.
 */
const expectKept = async (page: Page, browserName: string, mediaId: string) => {
  if (browserName === "webkit") {
    await expect(
      page.getByText(/نمی‌تواند ویدیو را روی دستگاه نگه دارد/),
    ).toBeVisible();
    return;
  }
  // The copy is written while the video already plays from memory: wait for it.
  await expect.poll(() => keptSize(page, mediaId)).toBe(CLIP_SIZE);
};

test("a video from the device is kept on it, never uploaded, and makes the design as long as it is", async ({
  page,
  browserName,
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
    source: { kind: "local", name: "clip-8s.mp4", size: CLIP_SIZE },
    start: 0,
    duration: 8,
    offset: 0,
    hasAudio: true,
    width: 1080,
    height: 607.5,
  });
  await expectKept(page, browserName, String(document.objects[0]?.mediaId));
  expect(uploads).toEqual([]);
});

test("a video whose file this device no longer has is picked again, and plays from there on", async ({
  page,
  browserName,
}) => {
  await openEditor(page, {
    duration: 8,
    objects: [
      {
        id: "v1",
        kind: "video",
        source: {
          kind: "local",
          name: "clip-8s.mp4",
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
  const relink = page.getByRole("button", { name: "انتخاب دوبارهٔ فایل" });
  await expect(relink).toBeVisible();

  await page.getByTestId("video-relink-input").setInputFiles(CLIP);

  await expect(relink).toBeHidden();
  await expectKept(page, browserName, "m1");
  await openEditTools(page);
  await expect(page.getByRole("switch", { name: "صدای ویدیو" })).toBeChecked();
});

test("picking a different video when re-selecting a missing file deletes the old video and adds the new one", async ({
  page,
  browserName,
}) => {
  const { saved } = await openEditor(page, {
    duration: 2,
    objects: [
      {
        id: "v1",
        kind: "video",
        source: {
          kind: "local",
          name: "old.mp4",
          size: 123,
          lastModified: 0,
        },
        mediaId: "m1",
        mediaDuration: 2,
        offset: 0,
        hasAudio: false,
        volume: 1,
        x: 540,
        y: 675,
        width: 1080,
        height: 607.5,
        rotation: 0,
        start: 0,
        duration: 2,
      },
    ],
  });

  await page.getByRole("figure").click();
  const relink = page.getByRole("button", { name: "انتخاب دوبارهٔ فایل" });
  await expect(relink).toBeVisible();

  await page.getByTestId("video-relink-input").setInputFiles(CLIP);

  await expect(relink).toBeHidden();
  await expect(page.getByText("این همان ویدیوی قبلی نیست.")).toHaveCount(0);
  await openEditTools(page);
  await expect(page.getByRole("switch", { name: "صدای ویدیو" })).toBeChecked();

  await expect.poll(() => saved.length).toBeGreaterThan(0);
  const document = saved.at(-1)?.document as {
    duration: number;
    objects: Array<Record<string, unknown>>;
  };
  expect(document.duration).toBe(8);
  expect(document.objects).toHaveLength(1);
  expect(document.objects[0]).toMatchObject({
    kind: "video",
    source: { kind: "local", name: "clip-8s.mp4", size: CLIP_SIZE },
    start: 0,
    duration: 8,
    offset: 0,
    hasAudio: true,
    width: 1080,
    height: 607.5,
  });
  expect(document.objects[0]?.id).not.toBe("v1");
  expect(document.objects[0]?.mediaId).not.toBe("m1");
  await expectKept(page, browserName, String(document.objects[0]?.mediaId));
});

test("a video's sound is switched off and on in the edit menu, which stays open", async ({
  page,
}) => {
  await openEditor(page);
  await addVideo(page);
  await openEditTools(page);
  const sound = page.getByRole("switch", { name: "صدای ویدیو" });
  await expect(sound).toBeChecked();
  // The whole row can be tapped, not only the switch.
  await page.getByText("صدای ویدیو").click();
  await expect(sound).not.toBeChecked();
  await sound.click();
  await expect(sound).toBeChecked();
});

test("an export of a design with a video has the video's sound", async ({
  page,
}) => {
  await openEditor(page);
  await addVideo(page);
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const ready = page.getByTestId("export-preview");
  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  await page.getByRole("button", { name: "ساخت خروجی" }).click();
  await expect(ready).toBeVisible({ timeout: 90_000 });
  const [saved] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /ذخیره در گوشی|دانلود ویدیو/ }).click(),
  ]);
  const file = await saved.path();
  const bytes = [...readFileSync(file)];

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
  expect(tracks.video).toBe(true);
  expect(tracks.audio).toBe(true);
  expect(tracks.duration).toBeGreaterThan(7.5);
});

test("a portrait video from a phone, stored on its side with a rotation, stands upright", async ({
  page,
}) => {
  await page.goto("/");
  const bytes = [
    ...readFileSync(
      fileURLToPath(new URL("./fixtures/portrait-rot90.mp4", import.meta.url)),
    ),
  ];
  // The file is 320 by 180, red on the left and blue on the right, turned a quarter by its metadata.
  const shown = await page.evaluate(async (data) => {
    const { probeVideo } =
      await import("/src/features/studio/services/video-probe.ts");
    const { VideoSession } =
      await import("/src/features/studio/services/video-session.ts");
    const blob = new Blob([new Uint8Array(data)]);
    const probed = await probeVideo(blob);
    const canvas = document.createElement("canvas");
    const session = new VideoSession(blob, canvas, () => {});
    await session.seek(0.5);
    const context = canvas.getContext("2d");
    const blueAt = (y: number) =>
      context?.getImageData(canvas.width / 2, y, 1, 1).data[2] ?? 0;
    session.dispose();
    return {
      size: [probed.width, probed.height],
      topIsBlue: blueAt(10) > 200,
      bottomIsBlue: blueAt(canvas.height - 10) > 200,
    };
  }, bytes);
  expect(shown).toEqual({
    size: [180, 320],
    topIsBlue: true,
    bottomIsBlue: false,
  });
});

test("without AudioDecoder (Safari before 26) a video's sound is still read whole, a piece at a time", async ({
  page,
}) => {
  await page.goto("/");
  const bytes = [...readFileSync(CLIP)];
  const result = await page.evaluate(async (data) => {
    Object.defineProperty(window, "AudioDecoder", { value: undefined });
    const { probeVideo } =
      await import("/src/features/studio/services/video-probe.ts");
    const { createAudioFeedHost } =
      await import("/src/features/studio/services/audio-feed-host.ts");
    const blob = new Blob([new Uint8Array(data)]);
    const probed = await probeVideo(blob);
    const host = createAudioFeedHost({ m: blob });
    const feed = await host.open("m", 2, 8);
    const pieces: Array<{ timestamp: number; seconds: number; loud: boolean }> =
      [];
    for (;;) {
      const piece = await host.next(feed);
      if (!piece) break;
      pieces.push({
        timestamp: piece.timestamp,
        seconds: piece.left.length / piece.sampleRate,
        loud: piece.left.some((value) => Math.abs(value) > 0.1),
      });
    }
    host.dispose();
    return { hasAudio: probed.hasAudio, pieces };
  }, bytes);

  expect(result.hasAudio).toBe(true);
  expect(result.pieces[0]?.timestamp).toBe(2);
  // Each piece begins where the one before it ended, to within a packet, and the sound is there.
  for (const [index, piece] of result.pieces.entries()) {
    const before = result.pieces[index - 1];
    if (before) {
      expect(
        Math.abs(piece.timestamp - (before.timestamp + before.seconds)),
      ).toBeLessThan(0.05);
    }
    expect(piece.loud).toBe(true);
  }
  const total = result.pieces.reduce((sum, piece) => sum + piece.seconds, 0);
  expect(total).toBeGreaterThan(5.8);
  expect(total).toBeLessThan(6.3);
});

test("in Chromium the frames of a video are decoded in a Worker, and the canvas still shows them", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium");
  const workers: string[] = [];
  page.on("worker", (worker) => workers.push(worker.url()));
  // The browser's own player shows the video first; `native=0` takes the decoder it falls back to.
  await openEditor(page, undefined, "?native=0");
  await addVideo(page);
  await expect
    .poll(() => workers.some((url) => url.includes("video-preview")))
    .toBe(true);
  // The clip's strip of frames in the timeline is decoded in a Worker when the timeline opens.
  await openTimeline(page);
  await expect
    .poll(() => workers.some((url) => url.includes("filmstrip")))
    .toBe(true);
  // A frame came back from the Worker: the canvas that shows the video is not empty.
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll("canvas")].some((canvas) => {
          if (canvas.width < 64) return false;
          const data = canvas
            .getContext("2d")
            ?.getImageData(0, 0, canvas.width, canvas.height).data;
          return (
            !!data && data.some((value, index) => index % 4 === 3 && value > 0)
          );
        }),
      ),
    )
    .toBe(true);
});

test("playing a video in Chromium runs its sound in the audio Worker and leaks nothing on exit", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium");
  const workers: string[] = [];
  page.on("worker", (worker) => workers.push(worker.url()));
  await openEditor(page);
  await addVideo(page);
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  await page.getByRole("button", { name: "پخش", exact: true }).click();
  await expect
    .poll(() => workers.some((url) => url.includes("audio")))
    .toBe(true);

  await page.getByRole("button", { name: "توقف", exact: true }).click();
  await page.getByRole("link", { name: "برگشت به ویدیوها" }).click();
  await expect(
    page.getByRole("heading", { name: "ویدیوهای من" }),
  ).toBeVisible();
  await expect.poll(() => page.workers().length).toBe(0);
  const held = await page.evaluate(() =>
    (
      window as unknown as {
        __studioLedger: { counts: () => Record<string, number> };
      }
    ).__studioLedger.counts(),
  );
  expect(Object.values(held).every((count) => count === 0)).toBe(true);
});

test("creating a design from a video sizes the canvas to match the video and opens ready to caption", async ({
  page,
}) => {
  const { requests, saved } = await mockStudio(page);
  await page.goto("/studio");

  await page
    .getByRole("button", { name: /^(انتخاب ویدیو|ویدیوی جدید)$/ })
    .click();
  await page.getByTestId("create-video-file-input").setInputFiles(CLIP);

  const preview = page.getByTestId("create-video-preview");
  await expect(preview).toBeVisible();
  await expect(preview).toContainText("افقی");
  await page.getByRole("button", { name: "تغییر نام ویدیو" }).click();
  await expect(page.getByRole("textbox", { name: "نام ویدیو" })).toHaveValue(
    "clip-8s",
  );

  await page.getByRole("button", { name: "ادامه بدون زیرنویس" }).click();

  await expect(page).toHaveURL(/\/studio\/d-1$/);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  // Captions are the next step in the thumb dock; adding and editing sit beside them.
  await expect(
    page.getByRole("button", { name: "زیرنویس خودکار" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "افزودن", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "ویرایش", exact: true }),
  ).toBeVisible();

  const created = requests.find((request) => request.method === "POST")
    ?.body as {
    title: string;
    width: number;
    height: number;
  };
  expect(created.title).toBe("clip-8s");
  expect(created.width).toBeGreaterThan(created.height);
  expect(saved).toHaveLength(1);
  const doc = saved[0]?.document as {
    duration: number;
    objects: Array<Record<string, unknown>>;
  };
  expect(doc.duration).toBe(8);
  expect(doc.objects[0]).toMatchObject({
    kind: "video",
    width: created.width,
    height: created.height,
    x: created.width / 2,
    y: created.height / 2,
  });
});

test("creating a design from a rotated portrait phone video uses its upright dimensions", async ({
  page,
}) => {
  const portraitClip = fileURLToPath(
    new URL("./fixtures/portrait-rot90.mp4", import.meta.url),
  );
  const { requests } = await mockStudio(page);
  await page.goto("/studio");

  await page
    .getByRole("button", { name: /^(انتخاب ویدیو|ویدیوی جدید)$/ })
    .click();
  await page.getByTestId("create-video-file-input").setInputFiles(portraitClip);

  const preview = page.getByTestId("create-video-preview");
  await expect(preview).toBeVisible();
  await expect(preview).toContainText("۱۸۰ × ۳۲۰");
  await expect(preview).toContainText("عمودی");

  // It has no sound: that is said here, and the only way on is without captions.
  await expect(
    page.getByText("این ویدیو صدا نداره، پس نمی‌شه براش زیرنویس خودکار ساخت."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "ساخت زیرنویس" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "ادامه بدون زیرنویس" }).click();
  await expect(page).toHaveURL(/\/studio\/d-1$/);

  const created = requests.find((request) => request.method === "POST")
    ?.body as {
    width: number;
    height: number;
  };
  expect(created).toMatchObject({ width: 180, height: 320 });
});

test("a video stays where it is until its move button is turned on", async ({
  page,
}) => {
  const { saved } = await openEditor(page);
  await addVideo(page);
  await expect.poll(() => saved.length).toBeGreaterThan(0);
  const position = () => {
    const objects = saved.at(-1)?.document.objects as Array<{
      x: number;
      y: number;
    }>;
    return [objects[0]?.x, objects[0]?.y];
  };
  const start = position();
  const box = await page.getByRole("figure").boundingBox();
  if (!box) throw new Error("no canvas");
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const drag = async () => {
    await page.mouse.move(centre.x, centre.y);
    await page.mouse.down();
    await page.mouse.move(centre.x + 60, centre.y + 60, { steps: 8 });
    await page.mouse.up();
  };

  await drag();
  await page.waitForTimeout(600);
  expect(position()).toEqual(start);

  await openEditTools(page);
  await page.getByRole("button", { name: "جابه‌جایی" }).click();
  await drag();
  await expect.poll(position).not.toEqual(start);
});

test("adding a second video appends after the first and lets the user switch which uncaptioned clip to transcribe", async ({
  page,
}) => {
  const { saved } = await openEditor(page);

  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await page.getByTestId("video-file-input").setInputFiles(CLIP);
  await expect(
    page.getByRole("button", { name: "زیرنویس خودکار" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "افزودن", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "ویدیو", exact: true })
    .click();
  await page.getByTestId("video-file-input").setInputFiles(CLIP);

  await expect
    .poll(
      () =>
        (
          saved.at(-1)?.document as {
            duration: number;
            objects: Array<{ kind: string; start: number }>;
          }
        )?.objects.length,
    )
    .toBe(2);

  const doc = saved.at(-1)?.document as {
    duration: number;
    objects: Array<{ kind: string; start: number }>;
  };
  expect(doc.objects[0]?.start).toBe(0);
  expect(doc.objects[1]?.start).toBe(8);
  expect(doc.duration).toBe(16);

  // Auto-caption shows both uncaptioned clips to pick from right from the dock.
  await page.getByRole("button", { name: "زیرنویس خودکار" }).click();
  const picker = page.getByRole("group", { name: "ویدیوی انتخاب‌شده" });
  await expect(picker).toBeVisible();
  await expect(picker.getByRole("button")).toHaveCount(2);
});
