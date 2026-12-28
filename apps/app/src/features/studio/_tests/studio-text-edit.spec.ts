import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "8b3e4ca0-6d9f-4a4c-9e5b-3c4d5e6f7081";
const AUDIO_FILE = "33333333-3333-4333-8333-333333333333";
/** Three stretches of speech in 14 seconds, at about 0 to 2.6, 5.25 to 7.25 and 9.75 to 11.5. */
const SPEECH = fileURLToPath(
  new URL("./fixtures/speech-pauses.mp4", import.meta.url),
);

const WORDS = (
  [
    ["اِ", 300],
    ["سلام", 800],
    ["دوستان", 1400],
    ["خوبین.", 2000],
    ["امروز", 5400],
    ["درباره", 5900],
    ["پوست.", 6600],
    ["خداحافظ", 9900],
    ["تا", 10500],
    ["بعد.", 10900],
  ] as const
).map(([text, start]) => ({
  text,
  start_ms: start,
  end_ms: start + 380,
  speaker: null,
}));

const transcript = () => ({
  uuid: "44444444-4444-4444-8444-444444444444",
  file_uuid: AUDIO_FILE,
  status: "COMPLETED",
  language: "fa",
  duration_ms: 14_000,
  failure_message: null,
  created_at: new Date().toISOString(),
  expire_at: new Date(Date.now() + 864e5).toISOString(),
  words: WORDS,
  text: "",
});

interface SavedObject {
  kind: string;
  duration: number;
  cuts?: Array<[number, number]>;
  skips?: Array<[number, number]>;
}

const videoOf = (document: unknown) =>
  (document as { objects?: SavedObject[] } | undefined)?.objects?.find(
    (object) => object.kind === "video",
  );

const openText = async (page: Page, row = "برش دستی از روی متن") => {
  await page.getByRole("button", { name: "برش AI", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: row }).click();
  const sheet = page.getByRole("dialog", { name: row });
  await expect(sheet).toBeVisible();
  return sheet;
};

const openCaptioned = async (page: Page) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const studio = await mockStudio(page, [
    { uuid: DESIGN_ID, title: "متن", width: 1080, height: 1920 },
  ]);
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
  await page.route("**/api/v1/studio/uploads", (route) =>
    route.fulfill({ json: { uuid: AUDIO_FILE } }),
  );
  await page.route("**/api/v1/studio/caption-presets", (route) =>
    route.fulfill({ json: { system: [], mine: [], mine_limit: 5 } }),
  );
  await page.route("**/api/v1/studio/transcripts**", (route) =>
    route.fulfill({ json: transcript() }),
  );
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await page.getByTestId("video-file-input").setInputFiles(SPEECH);

  // With no words yet the sheet offers to have them written.
  const empty = await openText(page);
  await empty.getByRole("button", { name: "نوشتن متن" }).click();
  await page.getByText("فارسی", { exact: true }).click();
  await page.getByRole("button", { name: "ساخت زیرنویس" }).click();
  await expect(
    page.getByRole("heading", { name: "استایل زیرنویس" }),
  ).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "تمام" }).click();
  return studio;
};

test.setTimeout(150_000);

test("a sentence is cut from its text, kept after a reload, and put back", async ({
  page,
}) => {
  const { saved } = await openCaptioned(page);
  let sheet = await openText(page);
  await sheet
    .getByRole("button", { name: /^انتخاب جملهٔ/ })
    .nth(1)
    .click();
  await sheet.getByRole("button", { name: "حذف", exact: true }).click();

  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.cuts?.length ?? 0)
    .toBe(1);
  expect(videoOf(saved.at(-1)?.document)!.duration).toBeLessThan(8);
  const word = sheet.getByRole("button", { name: /^درباره/ });
  await expect(word).toHaveCSS("text-decoration-line", "line-through");
  await expect(word).toHaveAccessibleName(/حذف‌شده/);

  await page.reload();
  sheet = await openText(page);
  await expect(sheet.getByRole("button", { name: /^درباره/ })).toHaveCSS(
    "text-decoration-line",
    "line-through",
  );
  await sheet
    .getByRole("button", { name: /^انتخاب جملهٔ/ })
    .nth(1)
    .click();
  await sheet.getByRole("button", { name: "برگردون", exact: true }).click();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.duration ?? 0)
    .toBeGreaterThan(13.8);
  expect(videoOf(saved.at(-1)?.document)!.skips ?? []).toHaveLength(0);

  await sheet.getByRole("button", { name: "برگشت", exact: true }).click();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.cuts?.length ?? 0)
    .toBe(1);
});

test("on a small phone words are easy to hit, and the list is one tab stop", async ({
  page,
}) => {
  await openCaptioned(page);
  const sheet = await openText(page);
  const list = sheet.getByRole("group", { name: /^متن ویدیو/ });
  const word = list.getByRole("button", { name: "سلام", exact: true });
  expect((await word.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(list.locator('[data-roving][tabindex="0"]')).toHaveCount(1);
  expect(
    await sheet.evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
  ).toBe(true);

  await word.focus();
  // The text reads from the right, so the left arrow goes on.
  await page.keyboard.press("ArrowLeft");
  await expect(
    list.getByRole("button", { name: "دوستان", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    list.getByRole("button", { name: "دوستان", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("one tap reaches from a word to its whole sentence", async ({ page }) => {
  const { saved } = await openCaptioned(page);
  const sheet = await openText(page);
  await sheet.getByRole("button", { name: /^درباره/ }).click();
  await sheet.getByRole("button", { name: "کل جمله", exact: true }).click();
  for (const word of ["امروز", "درباره", "پوست."]) {
    await expect(
      sheet.getByRole("button", { name: word, exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
  }
  await expect(
    sheet.getByRole("button", { name: "خداحافظ", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
  await sheet.getByRole("button", { name: "حذف", exact: true }).click();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.cuts?.length ?? 0)
    .toBe(1);
});

test("the hesitation sound is suggested and ticked", async ({ page }) => {
  const { saved } = await openCaptioned(page);
  const sheet = await openText(page, "بازبینی تپق‌ها");
  await expect(
    sheet.getByRole("checkbox", { name: /صداهای اضافه/ }),
  ).toBeChecked();
  await expect(sheet.getByText(/←/)).toBeVisible();
  await sheet.getByRole("button", { name: /^حذف .* مورد$/ }).click();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.cuts?.length ?? 0)
    .toBeGreaterThan(0);
});

test("manual text cut links clearly to caption spelling fix", async ({
  page,
}) => {
  await openCaptioned(page);
  const sheet = await openText(page);
  await expect(
    sheet.getByText("اینجا فقط تکهٔ ویدیو بریده می‌شه."),
  ).toBeVisible();
  await sheet
    .getByRole("button", { name: "غلط املایی داری؟ اصلاح زیرنویس" })
    .click();
  await expect(page.getByTestId("caption-words")).toBeVisible();
});

test("keep only keeps the selected sentence and cuts everything else in one undo step", async ({
  page,
}) => {
  const { saved } = await openCaptioned(page);
  const sheet = await openText(page);
  await sheet
    .getByRole("button", { name: /^انتخاب جملهٔ/ })
    .nth(1)
    .click();
  await sheet.getByRole("button", { name: "فقط همین بمونه" }).click();

  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.cuts?.length ?? 0)
    .toBe(2);
  expect(videoOf(saved.at(-1)?.document)!.duration).toBeLessThan(6);
  await expect(sheet.getByRole("button", { name: /^درباره/ })).not.toHaveCSS(
    "text-decoration-line",
    "line-through",
  );
  await expect(sheet.getByRole("button", { name: /^سلام/ })).toHaveCSS(
    "text-decoration-line",
    "line-through",
  );

  await sheet.getByRole("button", { name: "برگشت", exact: true }).click();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.cuts?.length ?? 0)
    .toBe(0);
});

test("the exported video has neither the picture's time nor the sound of a cut sentence", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("studio-v2:export-quality", "low"),
  );
  const { saved } = await openCaptioned(page);
  const sheet = await openText(page);
  await sheet
    .getByRole("button", { name: /^انتخاب جملهٔ/ })
    .nth(1)
    .click();
  await sheet.getByRole("button", { name: "حذف", exact: true }).click();
  await expect
    .poll(() => videoOf(saved.at(-1)?.document)?.cuts?.length ?? 0)
    .toBe(1);
  const { duration } = videoOf(saved.at(-1)?.document)!;
  await page.keyboard.press("Escape");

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
      let loud = 0;
      for (let at = 0; at + 480 <= samples.length; at += 480) {
        let sum = 0;
        for (let i = at; i < at + 480; i += 1) sum += samples[i]! ** 2;
        if (Math.sqrt(sum / 480) > 0.01) loud += 0.01;
      }
      return { duration: sound.duration, loud };
    },
    [...readFileSync(path)],
  );
  expect(Math.abs(heard.duration - duration)).toBeLessThan(0.2);
  // About 6.3 seconds are spoken in the file; the cut sentence is 2 of them.
  expect(heard.loud).toBeLessThan(4.8);
  expect(heard.loud).toBeGreaterThan(2.5);
});
