import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";
const SCRIPT = Array.from(
  { length: 120 },
  (_, index) => `جمله ${index + 1} از متن`,
).join("\n");

interface TestCamera {
  speak: (on: boolean) => void;
  asked: MediaStreamConstraints[];
  live: () => number;
  allow: () => void;
  /** As if the phone was turned on its side: the picture comes lying down. */
  turn: () => void;
}

/** A camera made of a canvas that changes, and a microphone whose voice the test turns on and off. */
const giveCamera = (page: Page, answer: "open" | "denied" = "open") =>
  page.addInitScript((mode) => {
    const tracks: MediaStreamTrack[] = [];
    const asked: MediaStreamConstraints[] = [];
    let gain: GainNode | undefined;
    let refuse = mode === "denied";
    let turn = () => {};
    navigator.mediaDevices.enumerateDevices = async () =>
      ["front", "other"].map(
        (name) =>
          ({
            kind: "videoinput",
            deviceId: name,
            label: name,
          }) as MediaDeviceInfo,
      );
    navigator.mediaDevices.getUserMedia = async (wanted = {}) => {
      asked.push(wanted);
      if (refuse) {
        throw new DOMException("no", "NotAllowedError");
      }
      const canvas = document.createElement("canvas");
      canvas.width = 360;
      canvas.height = 640;
      const brush = canvas.getContext("2d")!;
      let frame = 0;
      // Red on the left, blue on the right, green at the top: a mirrored or turned picture cannot hide.
      setInterval(() => {
        frame += 1;
        const { width, height } = canvas;
        brush.fillStyle = "#ff0000";
        brush.fillRect(0, 0, width / 2, height);
        brush.fillStyle = "#0000ff";
        brush.fillRect(width / 2, 0, width / 2, height);
        brush.fillStyle = "#00ff00";
        brush.fillRect(0, 0, width, height / 8);
        // Something that moves, so every frame is a new one.
        brush.fillStyle = "#888888";
        brush.fillRect((frame * 3) % width, height - 20, 20, 20);
      }, 33);
      turn = () => {
        canvas.width = 640;
        canvas.height = 360;
      };
      const context = new AudioContext();
      const voice = context.createOscillator();
      gain = context.createGain();
      gain.gain.value = 0;
      const out = context.createMediaStreamDestination();
      voice.connect(gain).connect(out);
      voice.start();
      const stream = new MediaStream([
        ...canvas.captureStream(30).getVideoTracks(),
        ...out.stream.getAudioTracks(),
      ]);
      tracks.push(...stream.getTracks());
      return stream;
    };
    const camera: TestCamera = {
      speak: (on) => {
        if (gain) gain.gain.value = on ? 0.4 : 0;
      },
      asked,
      allow: () => {
        refuse = false;
      },
      live: () => tracks.filter((item) => item.readyState === "live").length,
      turn: () => turn(),
    };
    Object.assign(window, { testCamera: camera });
  }, answer);

const speak = (page: Page, on: boolean) =>
  page.evaluate(
    (value) =>
      (window as unknown as { testCamera: TestCamera }).testCamera.speak(value),
    on,
  );

const liveTracks = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { testCamera: TestCamera }).testCamera.live(),
  );

const openRecorder = async (page: Page) => {
  const studio = await mockStudio(page, [
    { uuid: DESIGN_ID, title: "ویدیو", width: 1080, height: 1350 },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await page.getByRole("button", { name: "ضبط با متن‌خوان" }).click();
  return studio;
};

const toCamera = (page: Page) =>
  page.getByRole("button", { name: "رفتن به دوربین" }).click();
const press = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();
const record = (page: Page) => press(page, "شروع ضبط");
const pause = (page: Page) => press(page, "مکث ضبط");
const resume = (page: Page) => press(page, "ادامهٔ ضبط");
const done = (page: Page) => press(page, "تمومه");
const useIt = (page: Page) =>
  page.getByRole("button", { name: "استفاده از این ویدیو" });
const recorded = (page: Page) => page.getByLabel("ویدیوی ضبط‌شده");
const scrolled = (page: Page) =>
  page.getByTestId("prompter").evaluate((box) => box.scrollTop);
const timer = (page: Page, text: string) =>
  expect(page.getByRole("timer")).toHaveText(text, { timeout: 15_000 });

/** Where red, blue and green are in a picture, as the middle of each. */
interface Colours {
  red: { x: number; y: number };
  blue: { x: number; y: number };
  green: { x: number; y: number };
}

const coloursOfImage = (page: Page, data: string) =>
  page.evaluate(async (url): Promise<Colours> => {
    const image = await createImageBitmap(await (await fetch(url)).blob());
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const brush = canvas.getContext("2d")!;
    brush.drawImage(image, 0, 0);
    const { data: pixels } = brush.getImageData(
      0,
      0,
      image.width,
      image.height,
    );
    const sums = [0, 1, 2].map(() => ({ x: 0, y: 0, count: 0 }));
    for (let at = 0; at < pixels.length; at += 4) {
      const rgb = [pixels[at], pixels[at + 1], pixels[at + 2]];
      const which = rgb.findIndex(
        (value, channel) =>
          value > 180 && rgb.every((other, i) => i === channel || other < 90),
      );
      if (which < 0) continue;
      sums[which].x += (at / 4) % image.width;
      sums[which].y += Math.floor(at / 4 / image.width);
      sums[which].count += 1;
    }
    const middle = ({ x, y, count }: (typeof sums)[number]) => ({
      x: x / count,
      y: y / count,
    });
    const [red, green, blue] = sums.map(middle);
    return { red, green, blue };
  }, data);

/** A frame of a `<video>` as the browser draws it, which is where a mirroring matrix has to be obeyed. */
const frameOf = (page: Page, source?: number[]) =>
  page.evaluate(async (bytes) => {
    const video = bytes
      ? document.createElement("video")
      : document.querySelector<HTMLVideoElement>("[role=dialog] video[src]")!;
    if (bytes) {
      video.muted = true;
      video.src = URL.createObjectURL(
        new Blob([new Uint8Array(bytes)], { type: "video/mp4" }),
      );
    }
    if (video.readyState < 2) {
      await new Promise((ready) =>
        video.addEventListener("loadeddata", ready, { once: true }),
      );
    }
    await new Promise((seeked) => {
      video.addEventListener("seeked", seeked, { once: true });
      video.currentTime = 0.5;
    });
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    return canvas.toDataURL("image/png");
  }, source);

const expectSides = (colours: Colours, mirrored: boolean) => {
  if (mirrored) expect(colours.red.x).toBeGreaterThan(colours.blue.x);
  else expect(colours.red.x).toBeLessThan(colours.blue.x);
  // Upright, whichever way round.
  expect(colours.green.y).toBeLessThan(colours.red.y);
};

const recordTake = async (page: Page, seconds = "۰:۰۲") => {
  await toCamera(page);
  await record(page);
  await timer(page, seconds);
  await done(page);
  await expect(recorded(page)).toBeVisible({ timeout: 30_000 });
};

const keptKeys = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve, reject) => {
        const open = indexedDB.open("perpix-studio-takes");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const count = db.transaction("kv").objectStore("kv").count();
          count.onsuccess = () => {
            db.close();
            resolve(count.result);
          };
        };
      }),
  );

test.setTimeout(90_000);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
});

test("a video is recorded with the script, looked at and put in the design", async ({
  page,
}) => {
  await giveCamera(page);
  const { saved } = await openRecorder(page);
  await page.getByLabel("متنی که می‌خوای بگی").fill(SCRIPT);
  await toCamera(page);
  await expect(page.getByTestId("prompter")).toContainText("جمله 1 از متن");
  await record(page);
  await timer(page, "۰:۰۳");
  await done(page);

  await expect(useIt(page)).toBeVisible({ timeout: 20_000 });
  // The camera is let go as soon as it is not needed.
  await expect.poll(() => liveTracks(page)).toBe(0);
  // The file knows its length, so it can be moved about in at once.
  const length = await page
    .getByLabel("ویدیوی ضبط‌شده")
    .evaluate(async (video: HTMLVideoElement) => {
      if (!(video.readyState >= 1)) {
        await new Promise((done) =>
          video.addEventListener("loadedmetadata", done, { once: true }),
        );
      }
      return video.duration;
    });
  expect(length).toBeGreaterThan(2);
  expect(length).toBeLessThan(6);
  await page
    .getByLabel("ویدیوی ضبط‌شده")
    .evaluate((video: HTMLVideoElement) => video.play());
  await expect
    .poll(() =>
      page
        .getByLabel("ویدیوی ضبط‌شده")
        .evaluate((video: HTMLVideoElement) => video.currentTime),
    )
    .toBeGreaterThan(0.5);
  await useIt(page).click();

  await expect(page.getByRole("button", { name: "حذف مکث‌ها" })).toBeVisible();
  const videoOf = (document: unknown) =>
    (
      document as {
        objects?: Array<{ kind: string; duration: number; hasAudio: boolean }>;
      }
    )?.objects?.[0];
  await expect.poll(() => videoOf(saved.at(-1)?.document)?.kind).toBe("video");
  const video = videoOf(saved.at(-1)?.document)!;
  expect(video.hasAudio).toBe(true);
  expect(Math.abs(video.duration - length)).toBeLessThan(0.3);
});

test("the text waits while nobody speaks and goes on with the voice", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  await page.getByLabel("متنی که می‌خوای بگی").fill(SCRIPT);
  await toCamera(page);
  await record(page);
  await expect(page.getByRole("timer")).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  const quiet = await scrolled(page);
  expect(quiet).toBeLessThan(5);

  await speak(page, true);
  await expect.poll(() => scrolled(page)).toBeGreaterThan(quiet + 40);
  await speak(page, false);
  await page.waitForTimeout(1300);
  const paused = await scrolled(page);
  await page.waitForTimeout(700);
  expect(Math.abs((await scrolled(page)) - paused)).toBeLessThan(2);
});

test("Back pauses a recording and keeps it, and it is only thrown away when that is confirmed", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  await toCamera(page);
  await record(page);
  await expect(page.getByRole("timer")).toHaveText("۰:۰۱", { timeout: 15_000 });
  await page.goBack();
  await expect(page.getByText("۱ تیکه")).toBeVisible();
  await done(page);
  await expect(recorded(page)).toBeVisible({ timeout: 30_000 });

  await page.goBack();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "نگهش دار" }).click();
  await expect(useIt(page)).toBeVisible();
  await page.getByRole("button", { name: "ضبط دوباره" }).click();
  await page.getByRole("button", { name: "دور بنداز" }).click();
  await expect(page.getByRole("button", { name: "شروع ضبط" })).toBeEnabled();
  await page.goBack();
  await expect(page.getByLabel("متنی که می‌خوای بگی")).toBeVisible();
  await expect.poll(() => liveTracks(page)).toBe(0);
});

test("a countdown can be taken back before anything is recorded", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  await toCamera(page);
  await record(page);
  await expect(page.getByRole("dialog").getByRole("status")).toHaveText("۳");
  await press(page, "لغو شمارش");
  await expect(page.getByRole("button", { name: "شروع ضبط" })).toBeVisible();
  await page.waitForTimeout(3300);
  await expect(page.getByRole("timer")).toHaveCount(0);
});

test("a refused camera is explained and can be asked for again", async ({
  page,
}) => {
  await giveCamera(page, "denied");
  await openRecorder(page);
  await toCamera(page);
  await expect(page.getByRole("alert")).toContainText("اجازهٔ دوربین");
  await expect(page.getByRole("button", { name: "شروع ضبط" })).toBeDisabled();
  await page.evaluate(() =>
    (window as unknown as { testCamera: TestCamera }).testCamera.allow(),
  );
  await page.getByRole("button", { name: "تلاش دوباره" }).click();
  await expect(page.getByRole("button", { name: "شروع ضبط" })).toBeEnabled();
});

test("the script is kept for the next time, and is gone after signing out", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  const script = page.getByLabel("متنی که می‌خوای بگی");
  await script.fill("سلام دوستان");
  await page.getByRole("button", { name: "بستن" }).last().click();
  await expect(script).toHaveCount(0);
  await page.getByRole("button", { name: "ضبط با متن‌خوان" }).click();
  await expect(script).toHaveValue("سلام دوستان");

  const left = await page.evaluate(async () => {
    const { purgeStudioData } = await import("/src/features/studio/session.ts");
    await purgeStudioData();
    return Object.values(localStorage).join("\n");
  });
  expect(left).not.toContain("سلام دوستان");
});

test("a browser that cannot record does not offer it", async ({ page }) => {
  await page.addInitScript(() =>
    Reflect.deleteProperty(window, "MediaRecorder"),
  );
  await mockStudio(page, [
    { uuid: DESIGN_ID, title: "ویدیو", width: 1080, height: 1350 },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "ضبط با متن‌خوان" }),
  ).toHaveCount(0);
});

test("a new video can start with a recording, and takes its upright shape", async ({
  page,
}) => {
  await giveCamera(page);
  await mockStudio(page);
  await page.goto("/studio");
  await page
    .getByRole("button", { name: /^(انتخاب ویدیو|ویدیوی جدید)$/ })
    .click();
  await page.getByRole("button", { name: "ضبط با متن‌خوان" }).click();
  await toCamera(page);
  await record(page);
  await timer(page, "۰:۰۱");
  await done(page);
  await useIt(page).click({ timeout: 30_000 });
  await expect(page.getByTestId("create-video-preview")).toContainText("عمودی");
});

for (const method of ["matrix", "bake"]) {
  test(`a front camera video is saved as the preview showed it (${method}), in review, on the canvas and in the export`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await giveCamera(page);
    await page.addInitScript(
      (value) => localStorage.setItem("studio-v2:mirror-method", value),
      method,
    );
    await mockStudio(page, [
      { uuid: DESIGN_ID, title: "ویدیو", width: 1080, height: 1920 },
    ]);
    await page.goto(`/studio/${DESIGN_ID}`);
    await press(page, "افزودن ویدیو");
    await press(page, "ضبط با متن‌خوان");
    await recordTake(page);

    await expect(recorded(page)).toHaveAttribute("data-mirror-method", method);
    await expect(recorded(page)).toHaveAttribute(
      "data-mirrored",
      String(method === "matrix"),
    );
    expectSides(await coloursOfImage(page, await frameOf(page)), true);
    await useIt(page).click();
    await expect(page.locator("[data-save-status='saved']")).toBeVisible();

    const canvas = page.getByTestId("design-canvas-area");
    await expect(async () => {
      const shot = (await canvas.screenshot()).toString("base64");
      expectSides(
        await coloursOfImage(page, `data:image/png;base64,${shot}`),
        true,
      );
    }).toPass({ timeout: 30_000 });

    await press(page, "خروجی");
    await press(page, "ساخت خروجی");
    await expect(page.getByTestId("export-preview")).toBeVisible({
      timeout: 90_000,
    });
    const [saved] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /ذخیره در گوشی|دانلود ویدیو/ }).click(),
    ]);
    const bytes = [...readFileSync((await saved.path())!)];
    expectSides(await coloursOfImage(page, await frameOf(page, bytes)), true);
  });
}

test("with the mirroring switched off the video is saved as the camera saw it", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  await recordTake(page);
  await page.getByRole("switch", { name: "آینه‌ای ذخیره بشه" }).click();
  await expect(recorded(page)).toHaveAttribute("data-mirrored", "false");
  expectSides(await coloursOfImage(page, await frameOf(page)), false);
});

test("the back camera is not mirrored, in the preview or in the file", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  await toCamera(page);
  const preview = page.getByLabel("تصویر دوربین");
  await expect(preview).toHaveAttribute("data-facing", "user");
  await press(page, "عوض کردن دوربین");
  await expect(preview).toHaveAttribute("data-facing", "environment");
  await expect(preview).not.toHaveClass(/scale-x/);
  await record(page);
  await timer(page, "۰:۰۲");
  await done(page);
  await expect(recorded(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("switch")).toHaveCount(0);
  expectSides(await coloursOfImage(page, await frameOf(page)), false);
});

test("parts are recorded one by one, and deleting the last takes the script back", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  await page.getByLabel("متنی که می‌خوای بگی").fill(SCRIPT);
  await toCamera(page);
  await speak(page, true);
  await record(page);
  await timer(page, "۰:۰۲");
  await pause(page);
  await expect(page.getByText("۱ تیکه")).toBeVisible();
  const afterFirst = await scrolled(page);

  await resume(page);
  await timer(page, "۰:۰۵");
  await pause(page);
  await expect(page.getByText("۲ تیکه")).toBeVisible();
  expect(await scrolled(page)).toBeGreaterThan(afterFirst);
  await press(page, "حذف تیکهٔ آخر");
  await press(page, "دور بنداز");
  await expect(page.getByText("۱ تیکه")).toBeVisible();
  await expect
    .poll(async () => Math.abs((await scrolled(page)) - afterFirst))
    .toBeLessThan(3);

  await resume(page);
  await timer(page, "۰:۰۴");
  await done(page);
  await expect(recorded(page)).toBeVisible({ timeout: 30_000 });
  await expect(recorded(page)).toHaveAttribute("data-parts", "2");
  const length = await recorded(page).evaluate(async (video) => {
    const player = video as HTMLVideoElement;
    if (player.readyState < 1) {
      await new Promise((ready) =>
        player.addEventListener("loadedmetadata", ready, { once: true }),
      );
    }
    await player.play();
    return player.duration;
  });
  expect(length).toBeGreaterThan(3);
  expect(length).toBeLessThan(7);
});

test("turning the phone ends the part and nothing more is filmed until it is turned back", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  await toCamera(page);
  await record(page);
  await timer(page, "۰:۰۲");
  await page.evaluate(() =>
    (window as unknown as { testCamera: TestCamera }).testCamera.turn(),
  );
  await expect(page.locator("[data-notice='turned']")).toBeVisible();
  await expect(page.getByText("۱ تیکه")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "ادامهٔ ضبط", exact: true }),
  ).toBeDisabled();
});

test("a recording cut off by the page ending is offered back", async ({
  page,
}) => {
  await giveCamera(page);
  page.on("dialog", (dialog) => void dialog.accept());
  await openRecorder(page);
  await toCamera(page);
  await record(page);
  await timer(page, "۰:۰۴");
  await page.reload();

  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await press(page, "افزودن ویدیو");
  await press(page, "ضبط با متن‌خوان");
  await expect(page.getByRole("alertdialog")).toContainText("نیمه‌کاره");
  await press(page, "ادامه می‌دم");
  await expect(page.getByText("۱ تیکه")).toBeVisible();
  await done(page);
  await expect(recorded(page)).toBeVisible({ timeout: 30_000 });
});

test("the settings are kept, and signing out leaves no recording behind", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  await toCamera(page);
  await press(page, "تنظیمات ضبط");
  await press(page, "بدون");
  await page.getByRole("switch", { name: "خط‌های کمکی" }).click();
  await page.goBack();
  await expect(page.getByTestId("frame-guides")).toBeVisible();
  await record(page);
  await timer(page, "۰:۰۲");
  await pause(page);
  await expect.poll(() => keptKeys(page)).toBeGreaterThan(1);
  await page.evaluate(async () => {
    const { purgeStudioData } = await import("/src/features/studio/session.ts");
    await purgeStudioData();
  });
  expect(await keptKeys(page)).toBe(0);
});

test("the camera screen fits a narrow phone and a phone on its side", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  await page.getByLabel("متنی که می‌خوای بگی").fill(SCRIPT);
  await toCamera(page);
  for (const size of [
    { width: 320, height: 640 },
    { width: 740, height: 360 },
  ]) {
    await page.setViewportSize(size);
    const script = (await page.getByTestId("prompter").boundingBox())!;
    const main = page.getByRole("button", { name: "شروع ضبط" });
    const button = (await main.boundingBox())!;
    expect(button.width).toBeGreaterThanOrEqual(44);
    expect(button.y + button.height).toBeLessThanOrEqual(size.height);
    expect(button.y).toBeGreaterThanOrEqual(script.y + script.height);
  }
});
