import { expect, test, type Page } from "@playwright/test";

import { openAuthenticatedEditor } from "../../editor/_tests/image-editor-test-setup";

const video = (uuid: string, durationSeconds: number) => ({
  uuid,
  file_name: `${uuid}.mp4`,
  file_size: 1_000,
  content_type: "video/mp4",
  is_public: false,
  media_metadata: {
    kind: "video",
    width: 720,
    height: 1280,
    duration_seconds: durationSeconds,
  },
});

async function mountWithGallery(page: Page) {
  await openAuthenticatedEditor(page);
  await page.route("**/file-manager/user-files*", (route) =>
    route.fulfill({
      json: {
        files: [video("short", 10), video("long", 20), video("tail", 6)],
        has_next: false,
      },
    }),
  );
  await page.route("**/file-manager/files/presigned-urls", (route) => {
    const ids: string[] = route.request().postDataJSON().file_uuids;
    return route.fulfill({
      json: {
        files: ids.map((id) => ({
          file_uuid: id,
          preview_url: `https://storage.test/${id}`,
          download_url: `https://storage.test/${id}`,
          expire_at: new Date(Date.now() + 600_000).toISOString(),
        })),
      },
    });
  });
  await page.route("https://storage.test/**", (route) =>
    route.fulfill({ status: 404, body: "" }),
  );
  await page.evaluate(async () => {
    const path = "/src/features/dynamic-config/_tests/file-limits-harness.tsx";
    (await import(/* @vite-ignore */ path)).mountField();
  });
}

async function pick(page: Page, fileName: string) {
  await page.getByRole("button", { name: "افزودن ویدیو" }).first().click();
  await page.getByRole("button", { name: new RegExp(fileName) }).click();
  await page.getByRole("button", { name: /^افزودن 1/ }).click();
}

test("a gallery video longer than the model allows is refused with the limit", async ({
  page,
}) => {
  await mountWithGallery(page);

  await pick(page, "long.mp4");

  await expect(page.getByText("حداکثر 15 ثانیه")).toBeVisible();
  await expect(page.getByLabel("Selection")).toHaveText("");
});

test("the video that pushes the selection past its total is the one removed", async ({
  page,
}) => {
  await mountWithGallery(page);

  await pick(page, "short.mp4");
  await expect(page.getByLabel("Selection")).toHaveText("short");
  await pick(page, "tail.mp4");

  await expect(page.getByText("بیشتر از 15 ثانیه باشه")).toBeVisible();
  await expect(page.getByLabel("Selection")).toHaveText("short");
});

test("a local file over the size limit is refused before it is uploaded", async ({
  page,
}) => {
  let uploads = 0;
  await page.route("**/api/v1/file-manager/*upload*", (route) => {
    uploads++;
    return route.fulfill({ status: 500, json: {} });
  });
  await mountWithGallery(page);

  await page.getByRole("button", { name: "افزودن ویدیو" }).first().click();
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: "big.mp4",
      mimeType: "video/mp4",
      buffer: Buffer.alloc(2 * 1_048_576),
    });

  await expect(page.getByText("کمتر از 1 مگابایت")).toBeVisible();
  expect(uploads).toBe(0);
});
