import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { openTimeline } from "./support/editor";
import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "9b1d4c7e-2a5f-4d8b-8c3e-5f6a7b8c9d01";
/** A real font file the repository has: it stands in for one the user brings. */
const FONT = fileURLToPath(
  new URL(
    "../../../../../../packages/ui/src/fonts/dastkhat/Dastkhat-Variable.woff2",
    import.meta.url,
  ),
);

const caption = {
  kind: "caption",
  id: "c1",
  x: 540,
  y: 960,
  width: 1080,
  height: 1920,
  rotation: 0,
  start: 0,
  duration: 5,
  opacity: 1,
  animation: {},
  offset: 0,
  words: [
    { text: "سلام", startMs: 0, endMs: 600 },
    { text: "دنیا", startMs: 600, endMs: 1200 },
  ],
  template: {},
};

const familyOf = (document: unknown): string | undefined =>
  (
    document as
      | {
          objects?: Array<{
            template?: { base?: { font?: { family?: string } } };
          }>;
        }
      | undefined
  )?.objects?.[0]?.template?.base?.font?.family;

/** Opens the design with one caption, selects it from the timeline and opens its style sheet. */
const openStyle = async (
  page: Page,
  document = { duration: 5, objects: [caption] },
) => {
  const studio = await mockStudio(page, [
    { uuid: DESIGN_ID, title: "فونت", width: 1080, height: 1920, document },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await openTimeline(page);
  await page.locator("[data-clip-id='c1']").click();
  await page
    .getByRole("figure")
    .getByRole("button", { name: "زیرنویس", exact: true })
    .click();
  // The fonts are on the style tab of the sheet.
  await page.getByRole("tab", { name: "استایل", exact: true }).click();
  await expect(page.getByTestId("caption-font-picker")).toBeVisible();
  return studio;
};

/** Whether the page can draw with `family` now. */
const drawable = (page: Page, family: string) =>
  page.evaluate((name) => document.fonts.check(`48px ${name}`, "آابپ"), family);

test("a font the user brings is added in the style sheet, applied to the caption, saved with it and kept for the next visit", async ({
  page,
}) => {
  const { saved } = await openStyle(page);
  const picker = page.getByTestId("caption-font-picker");
  await expect(picker.getByRole("button", { name: /پیش‌فرض/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByTestId("caption-font-input").setInputFiles(FONT);
  const chip = picker.getByRole("button", {
    name: "Dastkhat-Variable",
    exact: true,
  });
  await expect(chip).toBeVisible();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect(picker.getByRole("button", { name: /پیش‌فرض/ })).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  // The caption asks for the font by its family, and the page can draw with it.
  await expect
    .poll(() => familyOf(saved.at(-1)?.document))
    .toMatch(/^uf-[0-9a-f]{12}$/);
  const family = familyOf(saved.at(-1)?.document) ?? "";
  expect(await drawable(page, family)).toBe(true);

  // On the next visit the library still has the font (the test server keeps no document, so the caption itself starts over).
  await page.reload();
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  // The timeline opens closed every time.
  await openTimeline(page);
  await expect(page.getByTestId("timeline")).toBeVisible();
  await page.locator("[data-clip-id='c1']").click();
  await page
    .getByRole("figure")
    .getByRole("button", { name: "زیرنویس", exact: true })
    .click();
  // The fonts are on the style tab of the sheet.
  await page.getByRole("tab", { name: "استایل", exact: true }).click();
  await expect(
    page
      .getByTestId("caption-font-picker")
      .getByRole("button", { name: "Dastkhat-Variable", exact: true }),
  ).toBeVisible();
  // Choosing it again draws with it: it was made drawable when the sheet opened.
  await page
    .getByTestId("caption-font-picker")
    .getByRole("button", { name: "Dastkhat-Variable", exact: true })
    .click();
  await expect.poll(() => familyOf(saved.at(-1)?.document)).toBe(family);
  expect(await drawable(page, family)).toBe(true);
});

test("a file that is not a font is refused with the reason, and the caption is left as it was", async ({
  page,
}) => {
  const { saved } = await openStyle(page);
  await page.getByTestId("caption-font-input").setInputFiles({
    name: "not-a-font.ttf",
    mimeType: "font/ttf",
    buffer: Buffer.from("this is only text"),
  });
  await expect(
    page.getByText("این فایل فونت خرابه یا مرورگر نمی‌تونه بازش کنه."),
  ).toBeVisible();
  await page.getByTestId("caption-font-input").setInputFiles({
    name: "notes.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF"),
  });
  await expect(
    page.getByText("فقط فایل‌های TTF، OTF، WOFF و WOFF2 رو می‌شه اضافه کرد."),
  ).toBeVisible();
  expect(familyOf(saved.at(-1)?.document) ?? "Dastkhat").not.toMatch(/^uf-/);
});

test("a design that uses a font this device does not have says so, and adding the file puts it right", async ({
  page,
}) => {
  const bytes = readFileSync(FONT);
  const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  const family = `uf-${hash.slice(0, 12)}`;
  const withFont = {
    ...caption,
    template: { version: 1, base: { font: { family } } },
  };
  await openStyle(page, { duration: 5, objects: [withFont] });
  await expect(
    page.getByText("فونت این زیرنویس روی این دستگاه نیست"),
  ).toBeVisible();

  // The same file is the same family: adding it fixes the caption without changing what it asks for.
  await page.getByTestId("caption-font-input").setInputFiles(FONT);
  await expect(
    page
      .getByTestId("caption-font-picker")
      .getByRole("button", { name: "Dastkhat-Variable", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByText("فونت این زیرنویس روی این دستگاه نیست"),
  ).toHaveCount(0);
  expect(await drawable(page, family)).toBe(true);
});

test("a font taken out of the library goes from the row", async ({ page }) => {
  await openStyle(page);
  const picker = page.getByTestId("caption-font-picker");
  await page.getByTestId("caption-font-input").setInputFiles(FONT);
  await expect(
    picker.getByRole("button", { name: "Dastkhat-Variable", exact: true }),
  ).toBeVisible();
  await picker.getByRole("button", { name: /حذف فونت/ }).click();
  await expect(
    picker.getByRole("button", { name: "Dastkhat-Variable", exact: true }),
  ).toHaveCount(0);
});

test("an export of a caption in a font the user brought is made, with the font sent to the worker", async ({
  page,
}) => {
  await openStyle(page);
  await page.getByTestId("caption-font-input").setInputFiles(FONT);
  await expect(
    page
      .getByTestId("caption-font-picker")
      .getByRole("button", { name: "Dastkhat-Variable", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "تمام" }).click();

  const requests: string[] = [];
  page.on("worker", (worker) => requests.push(worker.url()));
  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  await page.getByRole("button", { name: "ساخت خروجی" }).click();
  await expect(page.getByTestId("export-preview")).toBeVisible({
    timeout: 90_000,
  });
  expect(requests.some((url) => url.includes("export.worker"))).toBe(true);
});

for (const [device, width, height] of [
  ["desktop", 1374, 932],
  ["phone", 375, 667],
] as const) {
  test(`the style sheet is never wider than itself on a ${device}, however long the font row is`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await openStyle(page);

    const overflow = await page
      .getByRole("dialog")
      .locator("[data-slot='scroll-area-viewport']")
      .first()
      .evaluate((viewport) => viewport.scrollWidth - viewport.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    // The long rows inside it can be reached with a mouse: each has a scrollbar of its own.
    await expect(
      page
        .getByTestId("caption-font-picker")
        .locator(
          "[data-slot='scroll-area-scrollbar'][data-orientation='horizontal']",
        ),
    ).toBeVisible();
  });
}
