import { expect, test } from "./fixtures/image-settings";

const viewports = [
  { width: 375, height: 812 },
  { width: 812, height: 375 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];

for (const viewport of viewports) {
  test(`the composer stays small at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/generation/image");
    await expect(
      page
        .getByTestId("studio-model-control")
        .filter({ hasText: "Nano Banana" }),
    ).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const card = page.locator("[data-generation-composer-card]");
    await expect(page.locator("[data-generation-intro] h1")).toBeVisible();
    // The composer is small at rest, so the page stays in sight above it. A phone needs one more row, because the
    // model and the options are not squeezed into one.
    expect((await card.boundingBox())!.height).toBeLessThanOrEqual(
      viewport.width < 640 ? 270 : 230,
    );
    const [model, submit] = await Promise.all([
      page.getByTestId("studio-model-control").boundingBox(),
      card.locator('button[type="submit"]').boundingBox(),
    ]);
    expect(submit!.y).toBeGreaterThanOrEqual(model!.y + model!.height);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: test.info().outputPath("image-layout.png"),
      fullPage: true,
    });
  });
}
