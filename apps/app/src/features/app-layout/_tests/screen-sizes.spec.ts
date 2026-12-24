import { expect, test, type Page } from "@playwright/test";

import {
  mockAnonymousSession,
  mockAuthenticatedSession,
} from "../../../../__tests__/support/auth-session";
import { mockAppShellApis } from "../../auth/_tests/support";
import { mockStudio } from "../../studio/_tests/support/mock-studio";

const LANDSCAPE = { width: 800, height: 360 };
const SIZES = [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 412, height: 915 },
  LANDSCAPE,
  { width: 800, height: 1280 },
  { width: 1280, height: 800 },
];

const overflow = (page: Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    return [
      root.scrollHeight - window.innerHeight,
      root.scrollWidth - window.innerWidth,
    ];
  });

for (const size of SIZES) {
  test(`the first login step fits ${size.width}x${size.height} without scrolling`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await mockAnonymousSession(page);
    await page.goto("/auth/login");
    await expect(
      page.getByRole("textbox", { name: "شماره موبایل" }),
    ).toBeInViewport({ ratio: 1 });
    await expect(page.locator("form button[type=submit]")).toBeInViewport({
      ratio: 1,
    });
    await expect
      .poll(async () => Math.max(...(await overflow(page))))
      .toBeLessThanOrEqual(0);
  });
}

test("the three account sections are all in view on a small phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await mockAuthenticatedSession(page);
  await mockAppShellApis(page);
  await page.goto("/profile/settings");
  const links = page.locator('a[href^="/profile/"]');
  await expect(links).toHaveCount(3);
  for (const link of await links.all()) {
    await expect(link).toBeInViewport({ ratio: 1 });
  }
});

test("the menu still shows its links on a phone's side", async ({ page }) => {
  await page.setViewportSize(LANDSCAPE);
  await mockAuthenticatedSession(page);
  await mockAppShellApis(page);
  await page.goto("/gallery");
  await page.getByRole("button", { name: "منو" }).click();
  await expect(
    page.getByRole("dialog").locator("nav a").first(),
  ).toBeInViewport({ ratio: 1 });
});

test("with the timeline open on a phone's side, the canvas and the way back stay in view", async ({
  page,
}) => {
  await page.setViewportSize(LANDSCAPE);
  await mockStudio(page, [
    { uuid: "d-1", title: "ویدیو", width: 1080, height: 1350 },
  ]);
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
  await page.goto("/studio/d-1");
  await page.getByRole("button", { name: "افزودن", exact: true }).click();
  await page.getByRole("button", { name: "متن", exact: true }).click();
  await page.locator("textarea").fill("سلام");
  await page.getByRole("button", { name: "ذخیرهٔ متن" }).click();
  await page.getByRole("button", { name: "تایم‌لاین", exact: true }).click();

  // The same button now closes it.
  const close = page.getByRole("button", { name: "تایم‌لاین", exact: true });
  await expect(close).toBeInViewport({ ratio: 1 });
  const canvas = await page.getByTestId("design-canvas-area").boundingBox();
  expect(canvas?.height).toBeGreaterThan(150);
  await close.click();
  await expect(page.getByTestId("collapsed-transport")).toBeVisible();
});
