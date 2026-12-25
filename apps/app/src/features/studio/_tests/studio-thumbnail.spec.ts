import { expect, test } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";

test("a video whose picture never arrives leaves no blank card picture", async ({
  page,
}) => {
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
  await mockStudio(page, [
    {
      uuid: DESIGN_ID,
      title: "ویدیو",
      width: 1080,
      height: 1350,
      document: {
        version: 2,
        duration: 8,
        objects: [
          {
            id: "v",
            kind: "video",
            mediaId: "gone",
            start: 0,
            duration: 8,
            source: { kind: "local", name: "a.mp4", size: 1, lastModified: 0 },
            mediaDuration: 8,
            offset: 0,
            x: 540,
            y: 675,
            width: 1080,
            height: 1350,
            rotation: 0,
            hasAudio: false,
            volume: 1,
          },
        ],
      },
    },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  // Longer than the pause before a picture and every wait for the video's frame together.
  await page.waitForTimeout(10_000);
  await page.goto("/studio");
  const card = page
    .getByRole("listitem")
    .filter({ has: page.getByRole("button", { name: /ویدیو/ }) })
    .first();
  await expect(card).toBeVisible();
  await page.waitForTimeout(500);
  await expect(card.locator("img")).toHaveCount(0);
});
