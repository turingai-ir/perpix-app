import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "7a2d3b9f-5c8e-4f3b-8d4a-2b3c4d5e6f70";
const AUDIO_FILE = "33333333-3333-4333-8333-333333333333";
const CLIP = fileURLToPath(new URL("./fixtures/clip-8s.mp4", import.meta.url));

const WORDS = [
  ["سلام", 500],
  ["به", 900],
  ["پرپیکس", 1300],
].map(([text, start]) => ({
  text,
  start_ms: start,
  end_ms: Number(start) + 380,
  speaker: null,
}));

const transcript = (status: "PROCESSING" | "COMPLETED") => ({
  uuid: "44444444-4444-4444-8444-444444444444",
  file_uuid: AUDIO_FILE,
  status,
  language: "fa",
  duration_ms: 8000,
  failure_message: null,
  created_at: new Date().toISOString(),
  expire_at: new Date(Date.now() + 864e5).toISOString(),
  words: status === "COMPLETED" ? WORDS : [],
  text: "",
});

const PRESET = {
  uuid: "55555555-5555-4555-8555-555555555555",
  name: "طلایی براق",
  config: { version: 1 },
  schema_version: 1,
  is_active: true,
  sort_order: 1,
  source_preset_uuid: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

/** What the page sent: the audio file's type and what was asked of the transcript service. */
const mockSpeech = async (page: Page) => {
  const sent: { upload?: string; transcript?: unknown } = {};
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
  await page.route("**/api/v1/studio/uploads", (route) => {
    sent.upload = route
      .request()
      .postData()
      ?.match(/Content-Type: ([^\r]+)/)?.[1];
    return route.fulfill({ json: { uuid: AUDIO_FILE } });
  });
  await page.route("**/api/v1/studio/caption-presets", (route) =>
    route.fulfill({ json: { system: [PRESET], mine: [], mine_limit: 5 } }),
  );
  let polls = 0;
  await page.route("**/api/v1/studio/transcripts**", (route) => {
    if (route.request().method() === "POST") {
      sent.transcript = route.request().postDataJSON();
      return route.fulfill({ json: transcript("PROCESSING") });
    }
    polls += 1;
    return route.fulfill({
      json: transcript(polls >= 2 ? "COMPLETED" : "PROCESSING"),
    });
  });
  return sent;
};

const openWithVideo = async (page: Page) => {
  await mockStudio(page, [
    { uuid: DESIGN_ID, title: "زیرنویس", width: 1080, height: 1920 },
  ]);
  const sent = await mockSpeech(page);
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await page.getByTestId("video-file-input").setInputFiles(CLIP);
  return sent;
};

const makeCaptions = async (page: Page) => {
  await page.getByRole("button", { name: "زیرنویس خودکار" }).click();
  await page.getByText("فارسی", { exact: true }).click();
  await page.getByRole("button", { name: "ساخت زیرنویس" }).click();
};

const expectCanvasAboveSheet = (page: Page) =>
  expect
    .poll(async () => {
      // The page behind an open sheet is hidden from screen readers.
      const canvas = await page
        .getByRole("figure", { includeHidden: true })
        .boundingBox();
      const sheet = await page.getByRole("dialog").boundingBox();
      return canvas && sheet ? canvas.y + canvas.height <= sheet.y : false;
    })
    .toBe(true);

const QUOTA = {
  daily_limit: 5,
  used_today: 1,
  remaining: 4,
  max_duration_seconds: null,
  status: "OK",
  resets_at: null,
};

const mockQuota = (
  page: Page,
  quota: Record<string, unknown> = {},
  delayMs = 0,
) =>
  page.route("**/api/v1/studio/transcripts/quota", async (route) => {
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
    await route.fulfill({ json: { ...QUOTA, ...quota } });
  });

/** Picks a video in the "new video" panel, on a phone. */
const pickNewVideo = async (page: Page, clip = CLIP) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/studio");
  await page
    .getByRole("button", { name: /^(انتخاب ویدیو|ویدیوی جدید)$/ })
    .click();
  await page.getByTestId("create-video-file-input").setInputFiles(clip);
  await expect(page.getByTestId("create-video-preview")).toBeVisible();
};

const START = "ساخت زیرنویس";
const STYLE_HEADING = { name: "استایل زیرنویس" };

test("a caption cannot be added by hand", async ({ page }) => {
  await mockStudio(page, [
    { uuid: DESIGN_ID, title: "زیرنویس", width: 1080, height: 1920 },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByRole("button", { name: /زیرنویس/ })).toHaveCount(0);
});

test("a video from the device sends only its sound and gets a caption clip", async ({
  page,
}) => {
  const sent = await openWithVideo(page);
  await makeCaptions(page);
  // Work that costs money cannot be cancelled half way: no way out until it ends.
  await expect(page.getByRole("button", { name: "انصراف" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "در حال ساخت…" }),
  ).toBeVisible();

  // Generating captions automatically opens the style picker so the user picks a look right away.
  await expect(
    page.getByRole("heading", { name: "استایل زیرنویس" }),
  ).toBeVisible({ timeout: 20_000 });
  await expect(
    page.getByText("زیرنویست آماده‌ست؛ حالا ظاهرش رو انتخاب کن."),
  ).toBeVisible();
  await page.getByRole("button", { name: "تمام" }).click();
  // The words are edited from the style sheet and from the caption on the canvas, not from a dock button.
  await expect(page.getByRole("button", { name: "ویرایش کلمه‌ها" })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("button", { name: "زیرنویس", exact: true }),
  ).toBeVisible();
  expect(sent.upload).toBe("audio/mpeg");
  expect(sent.transcript).toMatchObject({
    file_uuid: AUDIO_FILE,
    language: "fa",
  });
});

test("the words of a caption can be corrected and the style picked", async ({
  page,
}) => {
  await openWithVideo(page);
  await makeCaptions(page);

  // Style picker opens right after generation: pick style & position, then jump straight to words.
  await expect(
    page.getByRole("heading", { name: "استایل زیرنویس" }),
  ).toBeVisible({ timeout: 20_000 });
  const card = page.getByRole("button", { name: "طلایی براق" });
  await card.click();
  await expect(card).toHaveAttribute("aria-pressed", "true");
  // Where the caption sits is set on its own tab.
  await page.getByRole("tab", { name: "جا و جلوه‌ها" }).click();
  await page.getByRole("button", { name: "وسط" }).click();
  await expect(page.getByRole("button", { name: "وسط" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "ویرایش کلمه‌ها" }).click();

  const words = page.getByTestId("caption-words").getByRole("button");
  await expect(words).toHaveCount(3);
  // A word is picked, and its text is corrected in the bar below.
  await words.nth(2).click();
  await page.getByRole("textbox", { name: "کلمهٔ ۳" }).fill("پرپیکس!");
  await expect(words.nth(2)).toHaveText("پرپیکس!");
  await page.getByRole("button", { name: "حذف کلمه" }).click();
  await expect(words).toHaveCount(2);
  await page.getByRole("button", { name: "تمام" }).click();
});

test("on a phone, the style sheet leaves the video in view, the dock stays compact, and tapping a word seeks the playhead", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWithVideo(page);
  await makeCaptions(page);

  // The style sheet opens by itself and the whole canvas fits above it.
  await expect(
    page.getByRole("heading", { name: "استایل زیرنویس" }),
  ).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(async () => (await page.getByRole("dialog").boundingBox())?.height)
    .toBeLessThanOrEqual(844 * 0.62 + 1);
  await expectCanvasAboveSheet(page);
  // Nothing covers the caption while its look is picked.
  await expect(page.getByTestId("selection-frame")).toHaveCount(0);

  // Closing style sheet leaves a compact dock (<= 6 actions) with the style, the video's text, adding and editing even when deselected.
  await page.getByRole("button", { name: "تمام" }).click();
  await page.getByRole("figure").click({ position: { x: 4, y: 4 } });
  const dockButtons = page
    .getByRole("toolbar", { name: "ابزارهای ویدیو" })
    .getByRole("button");
  expect(await dockButtons.count()).toBeLessThanOrEqual(6);
  await expect(
    page.getByRole("button", { name: "زیرنویس", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "ویرایش کلمه‌ها" })).toHaveCount(
    0,
  );

  // Tapping a word seeks the playhead silently to that word's timestamp, and exact timing stays collapsed in an accordion.
  await page
    .getByRole("toolbar", { name: "ابزارهای ویدیو" })
    .getByRole("button", { name: "زیرنویس", exact: true })
    .click();
  await page.getByRole("button", { name: "ویرایش کلمه‌ها" }).click();
  const words = page.getByTestId("caption-words").getByRole("button");
  await words.nth(2).click();
  await expect(page.locator("output[aria-label='زمان']")).toContainText(
    "۰:۰۱.۳",
  );
  await expect(page.getByRole("button", { name: "شروع زودتر" })).toBeHidden();
  await page.getByRole("button", { name: "تنظیم دقیق زمان" }).click();
  await expect(page.getByRole("button", { name: "شروع زودتر" })).toBeVisible();
});

test("a new video is captioned with one press, in the language chosen on the way in", async ({
  page,
}) => {
  await mockStudio(page);
  const sent = await mockSpeech(page);
  await mockQuota(page);
  let asked = 0;
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/transcripts"))
      asked += 1;
  });
  await pickNewVideo(page);
  await page.getByText("انگلیسی", { exact: true }).click();
  await page.getByRole("button", { name: START }).click();

  // Nothing else is pressed: the editor opens, makes the captions and shows them.
  await expect(page.getByRole("heading", STYLE_HEADING)).toBeVisible({
    timeout: 20_000,
  });
  await expect(page).toHaveURL(/\/studio\/d-1$/);
  expect(sent.transcript).toMatchObject({ language: "en" });
  await expectCanvasAboveSheet(page);

  // Back closes the panel alone, and then leaves the editor for the list.
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/studio\/d-1$/);
  await page.waitForTimeout(300);
  await page.goBack();
  await expect(page).toHaveURL(/\/studio$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // Coming back, or loading the page again, never asks for (and pays for) the captions a second time.
  await page.goForward();
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await page.waitForTimeout(500);
  expect(asked).toBe(1);
});

test("Back does not close the panel while captions are being made", async ({
  page,
}) => {
  await mockStudio(page);
  await mockSpeech(page);
  await mockQuota(page);
  await page.route("**/api/v1/studio/transcripts/4*", (route) =>
    route.fulfill({ json: transcript("PROCESSING") }),
  );
  await pickNewVideo(page);
  await page.getByRole("button", { name: START }).click();
  const working = page.getByRole("button", { name: "در حال ساخت…" });
  await expect(working).toBeVisible();
  await expectCanvasAboveSheet(page);
  for (let press = 0; press < 2; press += 1) {
    await page.goBack();
    await page.waitForTimeout(200);
    await expect(working).toBeVisible();
    await expect(page).toHaveURL(/\/studio\/d-1$/);
  }
});

test("a used-up day is told in the new-video panel, and the video still opens", async ({
  page,
}) => {
  await mockStudio(page);
  const sent = await mockSpeech(page);
  await mockQuota(page, { used_today: 5, remaining: 0, status: "REACHED" });
  await pickNewVideo(page);
  await expect(page.getByText("زیرنویس‌های امروزت تموم شد")).toBeVisible();
  await expect(page.getByRole("button", { name: START })).toHaveCount(0);
  await page.getByRole("button", { name: "ادامه بدون زیرنویس" }).click();
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(sent.transcript).toBeUndefined();
});

test("a day used up in the meantime is told in the editor, without asking for captions", async ({
  page,
}) => {
  await mockStudio(page);
  const sent = await mockSpeech(page);
  await mockQuota(page);
  await pickNewVideo(page);
  await expect(page.getByText(/زیرنویست رو ساختی/)).toBeVisible();
  await mockQuota(
    page,
    { used_today: 5, remaining: 0, status: "REACHED" },
    // Slow enough that what the first panel read is still there when the editor opens.
    1_500,
  );
  await page.getByRole("button", { name: START }).click();
  await expect(page).toHaveURL(/\/studio\/d-1$/);
  await expect(page.getByText("زیرنویس‌های امروزت تموم شد")).toBeVisible();
  expect(sent.transcript).toBeUndefined();
});

test("a store build offers no larger plan next to the captions left", async ({
  page,
}) => {
  test.skip(
    !process.env.VITE_APP_STORE,
    "needs a dev server started with VITE_APP_STORE=bazaar",
  );
  await mockStudio(page);
  await mockQuota(page, { used_today: 4, remaining: 1, status: "LAST" });
  await pickNewVideo(page);
  await expect(page.getByText("این آخرین زیرنویس امروزته")).toBeVisible();
  await expect(page.getByRole("button", { name: /اشتراک|پلن/ })).toHaveCount(0);
});

test("Back closes the new-video panel and stays on the list", async ({
  page,
}) => {
  await mockStudio(page);
  await mockSpeech(page);
  await mockQuota(page);
  await pickNewVideo(page);
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/studio$/);
});

test("a tap on the selected caption edits the words it shows, right on the video", async ({
  page,
}) => {
  await openWithVideo(page);
  await makeCaptions(page);
  await expect(page.getByRole("heading", STYLE_HEADING)).toBeVisible({
    timeout: 20_000,
  });
  await page.getByRole("tab", { name: "جا و جلوه‌ها" }).click();
  await page.getByRole("button", { name: "وسط" }).click();
  // Its last word, so that the caption is on screen.
  await page.getByRole("button", { name: "ویرایش کلمه‌ها" }).click();
  await page.getByTestId("caption-words").getByRole("button").nth(2).click();
  await page.getByRole("button", { name: "تمام" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const canvas = page.getByRole("figure");
  await canvas.click();
  await expect(page.getByRole("button", { name: "اصلاح زیرنویس" })).toBeVisible();
  await expect(page.getByTestId("canvas-caption-word-editor")).toHaveCount(0);
  await canvas.click();
  await expect(
    page.getByTestId("canvas-caption-word-editor").getByRole("textbox"),
  ).toBeFocused();
  await expect(page.getByTestId("caption-words")).toHaveCount(0);
});
