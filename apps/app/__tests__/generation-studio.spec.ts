import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";

import { expect, IDS, test } from "./fixtures/generation-studio";

const PROMPT = "یک فنجان قهوه روی میز چوبی";
const composer = (page: Page) =>
  page.locator("[data-generation-composer-card]");
const prompt = (page: Page) => composer(page).getByRole("textbox").first();
const submit = (page: Page) => composer(page).locator('button[type="submit"]');
const chip = (page: Page, name: string) =>
  page.getByTestId(`studio-${name}-control`);
const steps = (page: Page) => page.locator("[data-next-steps]").first();

/** The buttons of the newest result are on the screen and not under the floating composer. */
async function expectStepsReachable(page: Page) {
  await expect(async () => {
    const [last, card] = await Promise.all([
      page.locator("[data-next-steps] button").last().boundingBox(),
      composer(page).boundingBox(),
    ]);
    expect(last!.y + last!.height).toBeLessThanOrEqual(card!.y);
  }).toPass({ timeout: 8_000 });
}

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(prompt(page)).toBeEnabled({ timeout: 30_000 });
  await expect(submit(page)).toBeEnabled();
}

test("an image starts from the prompt, with its price on the button", async ({
  page,
  api,
}) => {
  await open(page, "/generation/image");
  await expect(submit(page)).toContainText("۱۰۰");
  await expect(page.locator('[data-studio-status="price"]')).toContainText(
    "۱۵۰",
  );
  await prompt(page).fill(PROMPT);
  await prompt(page).press("Control+Enter");
  await expect(page.locator("[data-request-summary]")).toContainText(PROMPT);
  await expect(steps(page)).toBeVisible();
  await expectStepsReachable(page);
  expect(api.generated).toHaveLength(1);
  expect(api.generated[0]).toMatchObject({ ai_model_uuid: IDS.image });
  await expect(prompt(page)).toHaveValue("");
});

test("an empty prompt is explained and nothing is sent", async ({
  page,
  api,
}) => {
  await open(page, "/generation/image");
  await submit(page).click();
  await expect(composer(page)).toContainText("اول بنویس چی بسازیم.");
  await expect(prompt(page)).toBeFocused();
  await expect(prompt(page)).toHaveAccessibleDescription(
    "اول بنویس چی بسازیم.",
  );
  await prompt(page).fill("ی");
  await expect(prompt(page)).not.toHaveAttribute("aria-invalid", "true");
  expect(api.generated).toHaveLength(0);
});

test("the large editor brings its text back only when applied", async ({
  page,
}) => {
  await open(page, "/generation/image");
  await prompt(page).fill(PROMPT);
  await page.getByRole("button", { name: "بزرگ‌کردن و ویرایش پرامپت" }).click();
  const editor = page.getByRole("dialog");
  await expect(editor.getByRole("textbox")).toHaveValue(PROMPT);
  await editor.getByRole("textbox").fill("متن تازه");
  await editor
    .getByRole("button", { name: "ثبت", exact: false })
    .or(editor.locator('[data-slot="dialog-footer"] button'))
    .first()
    .click();
  await expect(prompt(page)).toHaveValue("متن تازه");
});

test("a double press makes one generation", async ({ page, api }) => {
  api.holdGenerate = true;
  await open(page, "/generation/image");
  await prompt(page).fill(PROMPT);
  await submit(page).dblclick();
  await expect(page.locator("[data-generation-focus]")).toBeVisible();
  await expect.poll(() => api.generated.length).toBe(1);
  api.release();
  await expect(steps(page)).toBeVisible();
  expect(api.generated).toHaveLength(1);
});

test("the ratio and the cutout reach the request", async ({ page, api }) => {
  await open(page, "/generation/image");
  await chip(page, "aspect_ratio").click();
  await page.getByRole("dialog").getByRole("radio", { name: /9:16/ }).click();
  await expect(chip(page, "aspect_ratio")).toContainText("9:16");
  await page.getByRole("button", { name: "بدون پس‌زمینه", exact: true }).click();
  await prompt(page).fill(PROMPT);
  await submit(page).click();
  await expect.poll(() => api.generated.length).toBe(1);
  expect(JSON.stringify(api.generated[0])).toContain('"aspect_ratio":"9:16"');
  expect(JSON.stringify(api.generated[0])).toContain(
    '"background":"transparent"',
  );
  expect(JSON.stringify(api.generated[0])).toContain('"output_format":"PNG"');
});

test("a template fills the composer without generating, and gives own words back", async ({
  page,
  api,
}) => {
  await open(page, "/generation/image");
  await prompt(page).fill("نوشتهٔ خودم");
  await page.getByRole("button", { name: /کاور ریلز/ }).click();
  await expect(prompt(page)).toHaveValue(/کاور عمودی/);
  await expect(chip(page, "aspect_ratio")).toContainText("9:16");
  await page.getByRole("button", { name: "نوشته‌ام رو برگردون" }).click();
  await expect(prompt(page)).toHaveValue("نوشتهٔ خودم");
  expect(api.generated).toHaveLength(0);
});

test("a locked model shows the plans, or goes on with an open one", async ({
  page,
  api,
}) => {
  await open(page, "/generation/image");
  await prompt(page).fill(PROMPT);
  await chip(page, "model").click();
  await page.getByRole("dialog").getByText("Locked image model").click();
  await expect(page.locator('[data-studio-status="locked"]')).toBeVisible();
  await expect(submit(page)).toContainText("پلن");
  await composer(page)
    .getByRole("button", { name: /ادامه با/ })
    .click();
  await expect(chip(page, "model")).toContainText("Open image model");
  await expect(prompt(page)).toHaveValue(PROMPT);
  expect(api.generated).toHaveLength(0);
});

test("models can be searched by name", async ({ page }) => {
  await open(page, "/generation/image");
  await chip(page, "model").click();
  const panel = page.getByRole("dialog");
  await panel.getByPlaceholder("جست‌وجوی مدل…").fill("Locked");
  await expect(panel.getByText("Locked image model")).toBeVisible();
  await expect(panel.getByText("Open image model")).toHaveCount(0);
});

test("a short wallet offers the missing amount and keeps the request", async ({
  page,
  api,
}) => {
  api.balance = 50_000;
  await open(page, "/generation/image");
  await expect(page.locator('[data-studio-status="shortfall"]')).toContainText(
    "۱۰۰",
  );
  await expect(submit(page)).toContainText("شارژ و ساخت");
  await prompt(page).fill(PROMPT);
  await chip(page, "resolution").click();
  await page.getByRole("dialog").getByRole("radio", { name: /2K/ }).click();
  await submit(page).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(api.generated).toHaveLength(0);

  // The gateway leaves the app; the user comes back with a full wallet.
  api.balance = 5_000_000;
  await open(page, "/generation/image");
  await expect(prompt(page)).toHaveValue(PROMPT);
  await expect(chip(page, "resolution")).toContainText("2K");
  await expect(submit(page)).toContainText("بساز");
  expect(api.generated).toHaveLength(0);
  await submit(page).click();
  await expect.poll(() => api.generated.length).toBe(1);
  await expect(steps(page)).toBeVisible();
  // Once made, it does not come back.
  await page.goto("/generation/image");
  await expect(prompt(page)).toHaveValue("");
});

test("a balance held by other generations also leads to the charge", async ({
  page,
  api,
}) => {
  api.generateError = 1802;
  await open(page, "/generation/image");
  await prompt(page).fill(PROMPT);
  await submit(page).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  // The page behind an open dialog has no roles.
  await expect(composer(page).locator("textarea")).toHaveValue(PROMPT);
});

test("prompt and picture go along from photo to video", async ({
  page,
  api,
}) => {
  api.setConversation("IMAGE");
  await open(page, `/generation/image/${IDS.task}`);
  await steps(page).getByRole("button", { name: "ویدیوش کن" }).click();
  await expect(page.locator('[data-generation-studio="VIDEO"]')).toBeVisible();
  await expect(page.locator("[data-generation-mode]")).toHaveAttribute(
    "data-generation-mode",
    "image_to_video",
  );
  await expect(prompt(page)).toHaveValue(PROMPT);
  await expect(page).not.toHaveURL(/image=/);
  expect(api.generated).toHaveLength(0);
});

test("the photo and video switch keeps the words", async ({ page }) => {
  await open(page, "/generation/image");
  await prompt(page).fill(PROMPT);
  await composer(page)
    .getByRole("button", { name: "ویدیو", exact: true })
    .click();
  await expect(page.locator('[data-generation-studio="VIDEO"]')).toBeVisible();
  await expect(prompt(page)).toHaveValue(PROMPT);
});

test("a result can become a reference", async ({ page, api }) => {
  api.setConversation("IMAGE");
  await open(page, `/generation/image/${IDS.task}`);
  await steps(page)
    .getByRole("button", { name: "استفاده به‌عنوان مرجع" })
    .click();
  await expect(page.locator("[data-generation-mode]")).toHaveAttribute(
    "data-generation-mode",
    "image_to_image",
  );
  expect(api.generated).toHaveLength(0);
});

test("another one says its price and asks first", async ({ page, api }) => {
  api.setConversation("IMAGE");
  await open(page, `/generation/image/${IDS.task}`);
  await steps(page).getByRole("button", { name: "یکی دیگه" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("status")).toContainText("۱۰۰");
  await dialog.getByRole("button", { name: "انصراف" }).click();
  expect(api.generated).toHaveLength(0);
  await steps(page).getByRole("button", { name: "یکی دیگه" }).click();
  await dialog.getByRole("button", { name: "بساز", exact: true }).click();
  await expect.poll(() => api.generated.length).toBe(1);
});

test("editing a request brings its words and settings back", async ({
  page,
  api,
}) => {
  api.setConversation("IMAGE", { aspect_ratio: "16:9" });
  await open(page, `/generation/image/${IDS.task}`);
  await steps(page).getByRole("button", { name: "ویرایش درخواست" }).click();
  await expect(prompt(page)).toHaveValue(PROMPT);
  await expect(chip(page, "aspect_ratio")).toContainText("16:9");
});

test("a failure is explained and can be tried again", async ({ page, api }) => {
  api.setConversation("IMAGE", {}, "FAILED");
  await open(page, `/generation/image/${IDS.task}`);
  await expect(
    page.locator("[data-generation-studio]").getByRole("alert").first(),
  ).toBeVisible();
  await expect(prompt(page)).toHaveValue(PROMPT);
});

test("a video carries its camera move and seconds", async ({ page, api }) => {
  await open(page, "/generation/video");
  await prompt(page).fill(PROMPT);
  await chip(page, "camera").click();
  await page.getByRole("dialog").getByText("نزدیک‌شدن").click();
  await expect(chip(page, "camera")).toContainText("نزدیک‌شدن");
  await submit(page).click();
  await expect.poll(() => api.generated.length).toBe(1);
  expect(JSON.stringify(api.generated[0])).toContain("Slow camera push-in");
  await expect(steps(page)).toBeVisible();
});

test("a finished video goes to the caption studio", async ({ page, api }) => {
  api.setConversation("VIDEO");
  await open(page, `/generation/video/${IDS.task}`);
  await steps(page).getByRole("button", { name: "زیرنویس فارسی بذار" }).click();
  await expect(page).toHaveURL(/\/studio$/);
  await expect(page.getByRole("dialog")).toContainText("ویدیوی ساخته‌شده");
});

test("the plan suggestion can be closed and stays away", async ({ page }) => {
  await open(page, "/generation/image");
  const nudge = page.locator("[data-subscription-nudge]");
  await expect(nudge).toContainText("کیف پول");
  await nudge.getByRole("button", { name: "بستن" }).click();
  await expect(nudge).toHaveCount(0);
  await page.reload();
  await expect(submit(page)).toBeEnabled({ timeout: 30_000 });
  await expect(nudge).toHaveCount(0);
});

test("settings open in a sheet and count what changed", async ({ page }) => {
  await open(page, "/generation/image");
  await page.getByRole("button", { name: /^تنظیمات بیشتر/ }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: /حرفه‌ای/ }).click();
  await sheet.getByRole("textbox").first().fill("نوشته");
  await sheet.getByRole("button", { name: "تأیید و بستن" }).click();
  await expect(sheet).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /^تنظیمات بیشتر/ }),
  ).toContainText("۱");
});

test("going offline keeps the words and says why it waits", async ({
  page,
  context,
}) => {
  await open(page, "/generation/image");
  await prompt(page).fill(PROMPT);
  await context.setOffline(true);
  await expect(page.locator('[data-studio-status="offline"]')).toBeVisible();
  await expect(submit(page)).toBeDisabled();
  await context.setOffline(false);
  await expect(submit(page)).toBeEnabled();
  await expect(prompt(page)).toHaveValue(PROMPT);
});

for (const media of ["IMAGE", "VIDEO"] as const) {
  test(`an earlier ${media} conversation opens at its result`, async ({
    page,
    api,
  }) => {
    api.setConversation(media);
    await open(page, `/generation/${media.toLowerCase()}/${IDS.task}`);
    await expect(steps(page)).toBeVisible();
    await expectStepsReachable(page);
  });
}

for (const [button, mode] of [
  ["ادامه بده", "video_extend"],
  ["تغییرش بده", "video_edit"],
] as const) {
  test(`a finished video goes into ${mode}`, async ({ page, api }) => {
    const seedance = JSON.parse(
      readFileSync(
        new URL("./fixtures/seedance-video-config.json", import.meta.url),
        "utf8",
      ),
    );
    Object.assign(
      api.models.find((model) => model.uuid === IDS.video)!,
      {
        ...seedance,
      },
    );
    api.setConversation("VIDEO");
    await open(page, `/generation/video/${IDS.task}`);
    await steps(page).getByRole("button", { name: button }).click();
    await expect(page.locator("[data-generation-mode]")).toHaveAttribute(
      "data-generation-mode",
      mode,
    );
    expect(api.generated).toHaveLength(0);
    await prompt(page).fill(PROMPT);
    await submit(page).click();
    await expect.poll(() => api.generated.length).toBe(1);
    const config = JSON.stringify(api.generated[0]);
    expect(config).toContain(mode);
    expect(config).toContain(IDS.file);
  });
}

test("a session gets one plan suggestion after a result", async ({ page }) => {
  await open(page, "/generation/image");
  const nudge = page.locator("[data-subscription-nudge]");
  await prompt(page).fill(PROMPT);
  await submit(page).click();
  await expect(steps(page)).toBeVisible();
  await expect(nudge).toHaveCount(1);
  await prompt(page).fill(PROMPT);
  await page.goto("/generation/image");
  await prompt(page).fill(PROMPT);
  await submit(page).click();
  await expect(steps(page)).toBeVisible();
  await expect(nudge).toHaveCount(0);
});

test("the keyboard meets the model and the way of making before the prompt", async ({
  page,
  browserName,
}) => {
  test.skip(browserName === "webkit", "Safari tabs past buttons by default");
  await open(page, "/generation/video");
  await chip(page, "model").focus();
  await page.keyboard.press("Tab");
  await expect(chip(page, "mode")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(prompt(page)).toBeFocused();
});

test("taking the reference away leaves no error behind", async ({
  page,
  api,
}) => {
  api.setConversation("IMAGE");
  await page.goto(`/generation/image/${IDS.task}`);
  await steps(page).getByRole("button", { name: "مرجع" }).first().click();
  const remove = composer(page).getByRole("button", {
    name: "حذف تصویر مرجع 1",
  });
  await expect(remove).toBeVisible();
  const references = composer(page).locator("[data-generation-mode]");
  await expect(references).toHaveAttribute(
    "data-generation-mode",
    "image_to_image",
  );
  await remove.click();
  await expect(references).toHaveAttribute(
    "data-generation-mode",
    "text_to_image",
  );
  await prompt(page).fill(PROMPT);
  await expect(composer(page).getByRole("alert")).toHaveCount(0);
  await submit(page).click();
  await expect.poll(() => api.generated.length).toBe(1);
  expect(JSON.stringify(api.generated[0])).toContain('"text_to_image"');
  expect(JSON.stringify(api.generated[0])).not.toContain("reference_images");
});

test("the wheel scrolls a long list of models and the search stays", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await open(page, "/generation/image");
  await chip(page, "model").click();
  const panel = page.locator('[data-slot="responsive-picker-body"]');
  const body = panel.locator('[data-slot="scroll-area-viewport"]');
  await body
    .getByRole("radio")
    .first()
    .evaluate((tile) => {
      for (let index = 0; index < 25; index += 1)
        tile.parentElement!.append(tile.cloneNode(true));
    });
  // The panel moves while it opens and grows, so find it again for every turn of the wheel.
  await expect(async () => {
    const box = (await body.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + 60);
    await page.mouse.wheel(0, 400);
    await expect
      .poll(() => body.evaluate((element) => element.scrollTop), {
        timeout: 1_000,
      })
      .toBeGreaterThan(200);
  }).toPass({ timeout: 8_000 });
  await expect(page.getByRole("searchbox")).toBeInViewport();

  // The scrollbar of the kit shows where the list is, and can be dragged.
  const thumb = panel.locator('[data-slot="scroll-area-thumb"]');
  await expect(thumb).toBeVisible();
  const grip = (await thumb.boundingBox())!;
  const before = await body.evaluate((element) => element.scrollTop);
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    grip.x + grip.width / 2,
    grip.y + grip.height / 2 + 80,
    {
      steps: 4,
    },
  );
  await page.mouse.up();
  await expect
    .poll(() => body.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(before + 100);
});

test("requests are on the right and answers on the left", async ({
  page,
  api,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  api.setConversation("IMAGE");
  await page.goto(`/generation/image/${IDS.task}`);
  await expect(steps(page)).toBeVisible();
  const request = (await page
    .locator('[data-message-role="user"]')
    .boundingBox())!;
  const answer = (await page
    .locator('[data-message-role="assistant"] > *')
    .first()
    .boundingBox())!;
  expect(request.x + request.width).toBeGreaterThan(answer.x + answer.width);
  expect(answer.x).toBeLessThan(request.x);
});
