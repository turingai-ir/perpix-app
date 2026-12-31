import type { Page } from "@playwright/test";

import { expect, IDS, test } from "./fixtures/generation-studio";

/** The same studio on every kind of screen: nothing is cut off, covered, too small to press or broken. */
test.setTimeout(60_000);

const DEVICES = [
  { name: "small phone", width: 320, height: 568, touch: true },
  { name: "phone", width: 390, height: 844, touch: true },
  {
    name: "phone with the keyboard open",
    width: 390,
    height: 460,
    touch: true,
  },
  { name: "phone on its side", width: 844, height: 390, touch: true },
  { name: "tablet", width: 768, height: 1024, touch: true },
  { name: "tablet on its side", width: 1024, height: 768, touch: true },
  { name: "laptop", width: 1366, height: 768, touch: false },
  { name: "wide screen", width: 1920, height: 1080, touch: false },
] as const;

const LOOKS = [
  {
    name: "dark",
    colorScheme: "dark",
    reducedMotion: "no-preference",
    fx: "full",
  },
  {
    name: "light lite still",
    colorScheme: "light",
    reducedMotion: "reduce",
    fx: "lite",
  },
] as const;

/** Failed requests of the mocked page, and Safari's note that it does not know `interactive-widget`. */
const HARMLESS = /ERR_|interactive-widget/;

const card = (page: Page) => page.locator("[data-generation-composer-card]");

async function expectNoSidewaysOverflow(page: Page) {
  const wide = await page.evaluate(() => {
    const limit = document.documentElement.clientWidth;
    return document.documentElement.scrollWidth - limit;
  });
  expect(wide).toBeLessThanOrEqual(0);
}

/** The buttons of the composer smaller than the kit's touch target (40px). */
const smallTargets = (page: Page) =>
  card(page)
    .locator("button:visible")
    .evaluateAll((buttons) =>
      buttons
        .map((button) => {
          const { width, height } = button.getBoundingClientRect();
          return { name: button.textContent, width, height };
        })
        .filter(({ width, height }) => width < 39.5 || height < 39.5),
    );

/** What everything follows from comes before the words, on one line, and the options start at the first one. */
async function expectOrderedLayout(page: Page, media: "image" | "video") {
  const choices = card(page).locator("[data-composer-header] > *");
  await expect(choices).toHaveCount(media === "video" ? 3 : 2);
  const prompt = card(page).getByRole("textbox").first();
  const header = (await page
    .locator("[data-composer-header]")
    .boundingBox())!;
  expect(header.y + header.height).toBeLessThanOrEqual(
    (await prompt.boundingBox())!.y + 1,
  );
  const wide = page.viewportSize()!.width >= 640;
  if (wide) {
    const centers = await choices.evaluateAll((items) =>
      items.map((item) => {
        const { top, height } = item.getBoundingClientRect();
        return Math.round(top + height / 2);
      }),
    );
    expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1);
  }
  const options = card(page).locator('[data-slot="prompt-composer-params"]');
  const { scrolled, hidden } = await options.evaluate((row) => ({
    scrolled: Math.abs(row.scrollLeft),
    hidden: row.scrollWidth - row.clientWidth,
  }));
  expect(scrolled).toBeLessThanOrEqual(1);
  if (wide) expect(hidden).toBeLessThanOrEqual(1);
}

async function expectPanelFits(page: Page, chip: string) {
  await page.getByTestId(`studio-${chip}-control`).click();
  const panel = page.getByRole("dialog");
  await expect(panel).toBeVisible();
  const size = page.viewportSize()!;
  await expect(async () => {
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(-1);
    expect(box.y).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width).toBeLessThanOrEqual(size.width + 1);
    expect(box.y + box.height).toBeLessThanOrEqual(size.height + 1);
  }).toPass({ timeout: 5_000 });
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
}

for (const device of DEVICES) {
  for (const look of LOOKS) {
    for (const media of ["image", "video"] as const) {
      test.describe(`${media}, ${device.name}, ${look.name}`, () => {
        test.use({
          viewport: { width: device.width, height: device.height },
          hasTouch: device.touch,
          // Playwright cannot emulate a phone in Firefox; there only the size and the touch are a phone's.
          isMobile: ({ browserName }, provide) =>
            provide(device.touch && browserName !== "firefox"),
          colorScheme: look.colorScheme,
          contextOptions: { reducedMotion: look.reducedMotion },
        });

        test("makes one from start to finish", async ({ page, api }) => {
          const problems: string[] = [];
          page.on("pageerror", (error) => problems.push(error.message));
          page.on("console", (message) => {
            const text = message.text();
            if (message.type() === "error" && !HARMLESS.test(text))
              problems.push(text);
          });
          await page.goto(`/generation/${media}?fx=${look.fx}`);
          const submit = card(page).locator('button[type="submit"]');
          await expect(submit).toBeEnabled({ timeout: 15_000 });
          await expectNoSidewaysOverflow(page);
          await expectOrderedLayout(page, media);
          if (device.touch) expect(await smallTargets(page)).toEqual([]);

          const chips =
            media === "image"
              ? ["model", "aspect_ratio", "resolution"]
              : ["model", "mode", "duration", "camera"];
          for (const chip of chips) await expectPanelFits(page, chip);

          const prompt = card(page).getByRole("textbox").first();
          await prompt.fill("یک فنجان قهوه روی میز چوبی");
          await expect(prompt).toBeInViewport();
          await submit.click();
          await expect.poll(() => api.generated.length).toBe(1);
          const next = page.locator("[data-next-steps] button").first();
          await next.scrollIntoViewIfNeeded();
          await expect(next).toBeInViewport();
          await expectNoSidewaysOverflow(page);
          expect(page.url()).toContain(IDS.task);
          expect(problems).toEqual([]);
        });
      });
    }
  }
}
