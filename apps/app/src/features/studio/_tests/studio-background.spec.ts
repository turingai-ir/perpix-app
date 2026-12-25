import { expect, test } from "@playwright/test";

import { openBackgroundMenu } from "./support/editor";
import { mockStudio } from "./support/mock-studio";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("the background is picked from the dock, shows on the paper at once, and is saved with the design", async ({
  page,
}) => {
  const { saved } = await mockStudio(page, [
    { uuid: "a", title: "پوستر", width: 1080, height: 1350 },
  ]);
  await page.goto("/studio/a");
  // A panel open over the editor hides the page from the accessibility tree; the paper is found as it is.
  const paper = page.locator("figure");
  await expect(paper).toHaveCSS("background-color", "rgb(255, 255, 255)");

  await openBackgroundMenu(page);
  await page.getByRole("button", { name: "آبی", exact: true }).click();
  await expect(paper).toHaveCSS("background-color", "rgb(59, 130, 246)");
  await expect(page.getByRole("button", { name: "آبی", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "طیف 1" }).click();
  await expect(paper).toHaveCSS("background-image", /linear-gradient/);
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const document = saved.at(-1)?.document as { background: unknown };
  expect(document.background).toEqual({
    kind: "gradient",
    from: "#8b5cf6",
    to: "#ec4899",
    angle: 135,
  });

  // One undo takes the blend back to the colour before it.
  await page.getByRole("button", { name: "بستن" }).first().click();
  await page.keyboard.press("Control+z");
  await expect(paper).toHaveCSS("background-color", "rgb(59, 130, 246)");
});

test("the background is painted into the video, blends included", async ({
  page,
}) => {
  await page.goto("/");
  const pixels = await page.evaluate(async () => {
    const { paintDocument } =
      await import("/src/features/studio/model/paint-document.ts");
    const canvas = new OffscreenCanvas(100, 100);
    const context = canvas.getContext("2d")!;
    const document = {
      fps: 30,
      duration: 5,
      objects: [],
      background: {
        kind: "gradient",
        from: "#000000",
        to: "#ffffff",
        angle: 180,
      },
    } as const;
    paintDocument(context, document as never, { width: 100, height: 100 }, 0);
    const at = (y: number) => context.getImageData(50, y, 1, 1).data[0]!;
    return { top: at(1), bottom: at(98) };
  });
  // 180° runs from top to bottom: black at the top, white at the bottom.
  expect(pixels.top).toBeLessThan(20);
  expect(pixels.bottom).toBeGreaterThan(235);
});
