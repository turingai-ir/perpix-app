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
}

/** A camera made of a canvas that changes, and a microphone whose voice the test turns on and off. */
const giveCamera = (page: Page, answer: "open" | "denied" = "open") =>
  page.addInitScript((mode) => {
    const tracks: MediaStreamTrack[] = [];
    const asked: MediaStreamConstraints[] = [];
    let gain: GainNode | undefined;
    let refuse = mode === "denied";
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
      setInterval(() => {
        frame += 1;
        brush.fillStyle = `hsl(${(frame * 4) % 360} 60% 45%)`;
        brush.fillRect(0, 0, 360, 640);
      }, 33);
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
const record = (page: Page) =>
  page.getByRole("button", { name: "شروع ضبط" }).click();
const stop = (page: Page) =>
  page.getByRole("button", { name: "پایان ضبط" }).click();
const useIt = (page: Page) =>
  page.getByRole("button", { name: "استفاده از این ویدیو" });
const scrolled = (page: Page) =>
  page.getByTestId("prompter").evaluate((box) => box.scrollTop);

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
  await expect(page.getByRole("timer")).toHaveText("۰:۰۳", { timeout: 15_000 });
  await stop(page);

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

test("Back ends a recording but keeps it, and it is only thrown away when that is confirmed", async ({
  page,
}) => {
  await giveCamera(page);
  await openRecorder(page);
  await toCamera(page);
  await record(page);
  await expect(page.getByRole("timer")).toHaveText("۰:۰۱", { timeout: 15_000 });
  await page.goBack();
  await expect(useIt(page)).toBeVisible({ timeout: 20_000 });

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
  await stop(page);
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
  await expect(page.getByRole("timer")).toHaveText("۰:۰۱", { timeout: 15_000 });
  await stop(page);
  await useIt(page).click({ timeout: 20_000 });
  await expect(page.getByTestId("create-video-preview")).toContainText("عمودی");
});
