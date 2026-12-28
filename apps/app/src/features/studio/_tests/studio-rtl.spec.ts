import { expect, test, type Locator, type Page } from "@playwright/test";

import { openTextMenu, openTimeline } from "./support/editor";
import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "3c5e7a91-1b2d-4f6a-9c8e-0d1f2a3b4c5d";

const openDesign = async (page: Page, document?: Record<string, unknown>) => {
  const studio = await mockStudio(page, [
    { uuid: DESIGN_ID, title: "راست‌چین", width: 1080, height: 1080, document },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  return studio;
};

const addText = async (page: Page, text: string) => {
  await openTextMenu(page);
  await page.getByRole("textbox", { name: "متن" }).fill(text);
  await page.getByRole("button", { name: "ذخیرهٔ متن" }).click();
  await expect(page.getByTestId("canvas-text-editor")).toBeHidden();
};

const openAppearance = (page: Page) =>
  page.getByRole("button", { name: "ظاهر متن" }).click();

const closeSheet = async (page: Page) => {
  await page.getByRole("button", { name: "تمام" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
};

/**
 * Where the dark ink of `target` stands, as a share of its width from the left: the letters' black outline.
 * The selection frame is lighter than the threshold, so it does not count.
 */
const inkCentre = async (page: Page, target: Locator) => {
  const shot = await target.screenshot({ caret: "hide" });
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    let sum = 0;
    let count = 0;
    for (let at = 0; at < pixels.length; at += 4) {
      const light = pixels[at]! + pixels[at + 1]! + pixels[at + 2]!;
      if (light > 150) continue;
      sum += (at / 4) % image.width;
      count += 1;
    }
    return count ? sum / count / image.width : -1;
  }, shot.toString("base64"));
};

const canvasInk = (page: Page) => inkCentre(page, page.getByRole("figure"));

const expectSide = async (
  ink: () => Promise<number>,
  side: "left" | "center" | "right",
) => {
  const [from, to] = {
    left: [0, 0.4],
    center: [0.42, 0.58],
    right: [0.6, 1],
  }[side] as [number, number];
  await expect
    .poll(async () => {
      const at = await ink();
      return at >= from && at <= to ? side : at;
    })
    .toBe(side);
};

const BUTTONS = [
  ["چپ‌چین", "left"],
  ["راست‌چین", "right"],
  ["وسط‌چین", "center"],
] as const;

for (const [language, content] of [
  ["Persian", "سلام"],
  ["English", "Hello"],
  ["mixed", "iPhone نو"],
] as const) {
  test(`the alignment buttons move a ${language} text to the side they show, on the canvas and in the editor`, async ({
    page,
  }) => {
    await openDesign(page);
    await addText(page, content);

    for (const [name, side] of BUTTONS) {
      await openAppearance(page);
      const button = page.getByRole("button", { name });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await closeSheet(page);
      await expectSide(() => canvasInk(page), side);

      await page.getByRole("button", { name: "ویرایش نوشته" }).click();
      const editor = page.getByRole("textbox", { name: "متن" });
      await expectSide(() => inkCentre(page, editor), side);
      await page.getByRole("button", { name: "ذخیرهٔ متن" }).click();
      await expect(page.getByTestId("canvas-text-editor")).toBeHidden();
    }
  });
}

test("the alignment row runs left to right, as the sides it stands for", async ({
  page,
}) => {
  await openDesign(page);
  await addText(page, "سلام");
  await openAppearance(page);
  const x = async (name: string) =>
    (await page.getByRole("button", { name }).boundingBox())!.x;
  expect(await x("چپ‌چین")).toBeLessThan(await x("وسط‌چین"));
  expect(await x("وسط‌چین")).toBeLessThan(await x("راست‌چین"));
});

test("a mostly Persian text that starts in English reads right to left, on the canvas and in the editor", async ({
  page,
}) => {
  await openDesign(page);
  // A wide English word and two thin Persian ones: read right to left, the ink leans right.
  await addText(page, "MMMM ا ا");
  await expect.poll(() => canvasInk(page)).toBeGreaterThan(0.51);

  await page.getByRole("button", { name: "ویرایش نوشته" }).click();
  const editor = page.getByRole("textbox", { name: "متن" });
  await expect(editor).toHaveAttribute("dir", "rtl");
  await expect.poll(() => inkCentre(page, editor)).toBeGreaterThan(0.51);
});

const captionOf = (words: string[]) => ({
  duration: 5,
  objects: [
    {
      kind: "caption",
      id: "c1",
      x: 540,
      y: 540,
      width: 1080,
      height: 1080,
      rotation: 0,
      start: 0,
      duration: 5,
      opacity: 1,
      animation: {},
      offset: 0,
      words: words.map((text, index) => ({
        text,
        startMs: index * 400,
        endMs: index * 400 + 400,
      })),
      template: {},
    },
  ],
});

for (const [language, words, firstOnLeft] of [
  ["English", ["Hello", "world"], true],
  ["Persian", ["سلام", "دنیا"], false],
] as const) {
  test(`the word chips of a ${language} caption read in its own direction`, async ({
    page,
  }) => {
    await openDesign(page, captionOf([...words]));
    await openTimeline(page);
    await page.locator("[data-clip-id='c1']").click();
    await page
      .getByRole("figure")
      .getByRole("button", { name: "زیرنویس", exact: true })
      .click();
    await page.getByRole("button", { name: "ویرایش کلمه‌ها" }).click();

    const chips = page.getByTestId("caption-words").getByRole("button");
    await expect(chips).toHaveCount(2);
    const first = (await chips.nth(0).boundingBox())!;
    const second = (await chips.nth(1).boundingBox())!;
    expect(first.x < second.x).toBe(firstOnLeft);
  });
}

test("the timeline zoom slider grows toward the zoom-in button", async ({
  page,
}) => {
  await openDesign(page, captionOf(["سلام"]));
  await openTimeline(page);
  const zoomIn = page.getByRole("button", { name: "بزرگ‌نمایی تایم‌لاین" });
  const thumb = page.getByRole("slider", { name: "بزرگ‌نمایی", exact: true });
  const scale = async () =>
    Number(
      await page.getByTestId("timeline").getAttribute("data-pixels-per-second"),
    );

  const before = await scale();
  await thumb.focus();
  await page.keyboard.press("End");
  await expect.poll(scale).toBeGreaterThan(before);
  const track = page.locator("[data-slot='slider']", { has: thumb });
  const bounds = (await track.boundingBox())!;
  await page.mouse.click(bounds.x + 4, bounds.y + bounds.height / 2);
  const low = await scale();
  await page.mouse.click(
    bounds.x + bounds.width - 4,
    bounds.y + bounds.height / 2,
  );
  await expect.poll(scale).toBeGreaterThan(low);
  expect(bounds.x).toBeLessThan((await zoomIn.boundingBox())!.x);
});
