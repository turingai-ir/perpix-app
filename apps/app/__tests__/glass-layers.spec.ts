import { type Page } from "@playwright/test";

import { mockAppShellApis } from "../src/features/auth/_tests/support";
import { expect, test } from "./fixtures/image-settings";
import { mockAuthenticatedSession } from "./support/auth-session";

/* The Liquid Glass budget on a phone: at most 3 blurred surfaces (R16), one primary action per screen
 * and per sheet (R5). */

async function visibleBlurs(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("body *")]
      .filter((element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        return (
          style.backdropFilter !== "none" &&
          style.visibility !== "hidden" &&
          box.width > 0 &&
          box.height > 0 &&
          box.bottom > 0 &&
          box.top < innerHeight
        );
      })
      .map((element) => element.dataset.slot ?? element.className),
  );
}

const primaries = (scope: string) =>
  `${scope} [data-slot="button"]:is([data-variant="brand"], [data-variant="tinted"]):visible`;

test.use({ viewport: { width: 390, height: 844 } });

test.beforeEach(async ({ page }) => {
  await mockAppShellApis(page);
  await mockAuthenticatedSession(page);
});

for (const path of ["/", "/gallery", "/studio"]) {
  test(`${path} stays within the glass budget`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('[data-slot="bottom-navigation"]')).toBeVisible();

    expect((await visibleBlurs(page)).length).toBeLessThanOrEqual(3);
    expect(await page.locator(primaries("main")).count()).toBeLessThanOrEqual(
      1,
    );
  });
}

test("the phone menu is an inset sheet with no glass on glass", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "منو", exact: true }).click();
  const sheet = page.locator('[data-slot="sheet-content"]');
  await expect(sheet).toHaveAttribute("data-detent", "partial");
  await expect(sheet).toHaveCSS("transform", "none");

  const box = await sheet.boundingBox();
  expect(box?.x).toBeGreaterThan(0);
  expect((await visibleBlurs(page)).length).toBeLessThanOrEqual(3);
  const nested = await sheet.evaluate(
    (element) =>
      [...element.querySelectorAll("*")].filter(
        (child) => getComputedStyle(child).backdropFilter !== "none",
      ).length,
  );
  expect(nested).toBe(0);
  expect(
    await page.locator(primaries('[data-slot="sheet-content"]')).count(),
  ).toBeLessThanOrEqual(1);
});
