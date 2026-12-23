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
  await page.route("**/api/v1/file-manager/simple-upload", (route) => {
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
    page.getByText("زیرنویس ساخته شد؛ حالا استایل دلخواهت رو انتخاب کن."),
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
  await page.getByRole("tab", { name: "جایگاه و جلوه‌ها" }).click();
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
  await page.getByRole("textbox", { name: "کلمهٔ 3" }).fill("پرپیکس!");
  await expect(words.nth(2)).toHaveText("پرپیکس!");
  await page.getByRole("button", { name: "حذف کلمه" }).click();
  await expect(words).toHaveCount(2);
  await page.getByRole("button", { name: "تمام" }).click();
});

test("on a phone, the style sheet is tall, the dock stays compact, and tapping a word seeks the playhead", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWithVideo(page);
  await makeCaptions(page);

  // The style sheet opens by itself and leaves a strip of the screen above it.
  await expect(
    page.getByRole("heading", { name: "استایل زیرنویس" }),
  ).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(async () => (await page.getByRole("dialog").boundingBox())?.height)
    .toBeLessThanOrEqual(844 * 0.9 + 1);

  // Closing style sheet leaves a compact dock (<= 5 actions) with Style, Words, Next Video, and More even when deselected.
  await page.getByRole("button", { name: "تمام" }).click();
  await page.getByRole("figure").click({ position: { x: 4, y: 4 } });
  const dockButtons = page
    .getByRole("toolbar", { name: "ابزارهای طرح" })
    .getByRole("button");
  expect(await dockButtons.count()).toBeLessThanOrEqual(5);
  await expect(
    page.getByRole("button", { name: "زیرنویس", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "ویرایش کلمه‌ها" })).toHaveCount(
    0,
  );
  await expect(page.getByRole("button", { name: "ویدیو بعدی" })).toBeVisible();

  // Tapping a word seeks the playhead silently to that word's timestamp, and exact timing stays collapsed in an accordion.
  await page
    .getByRole("toolbar", { name: "ابزارهای طرح" })
    .getByRole("button", { name: "زیرنویس", exact: true })
    .click();
  await page.getByRole("button", { name: "ویرایش کلمه‌ها" }).click();
  const words = page.getByTestId("caption-words").getByRole("button");
  await words.nth(2).click();
  await expect(page.locator("output[aria-label='زمان']")).toContainText(
    "0:01.3",
  );
  await expect(page.getByRole("button", { name: "شروع زودتر" })).toBeHidden();
  await page.getByRole("button", { name: "تنظیم دقیق زمان" }).click();
  await expect(page.getByRole("button", { name: "شروع زودتر" })).toBeVisible();
});
