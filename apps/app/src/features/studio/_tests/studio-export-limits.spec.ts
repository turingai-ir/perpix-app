import { expect, test } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("the free plan makes the start of a long video, and so many a day", async ({
  page,
}) => {
  await mockStudio(page, [
    {
      uuid: DESIGN_ID,
      title: "ویدیو",
      width: 1080,
      height: 1350,
      document: {
        version: 2,
        duration: 5,
        objects: [
          {
            id: "a",
            kind: "text",
            text: "سلام",
            start: 0,
            duration: 5,
            x: 540,
            y: 600,
            width: 400,
            height: 120,
            rotation: 0,
            fontSize: 80,
            color: "#111111",
          },
        ],
      },
    },
  ]);
  await page.route("**/api/v1/user/subscription/active**", (route) =>
    route.fulfill({
      json: {
        plan: {
          is_default: true,
          kind: "caption",
          scopes: ["studio:read", "studio:write"],
          allowed_models: [],
          settings: {
            studio: {
              export_max_duration_seconds: 2,
              export_daily_limit: 1,
            },
          },
        },
      },
    }),
  );
  await page.route("**/api/v1/user/subscription/plans**", (route) =>
    route.fulfill({ json: { items: [], total_count: 0 } }),
  );
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();

  const exportButton = page.getByRole("button", {
    name: "خروجی",
    exact: true,
  });
  await exportButton.click();
  // It is said before anything is made, so nothing starts by itself.
  await expect(page.getByText("۲ ثانیه اولش ساخته می‌شه")).toBeVisible();
  await expect(page.getByText("امروز ۱ خروجی دیگه داری")).toBeVisible();
  await expect(page.getByText("پلن پرو: تا ۱۰ دقیقه")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "دیدن پلن‌های پرو" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "ساخت ۲ ثانیه اول" }).click();
  await expect(page.getByTestId("export-preview")).toBeVisible({
    timeout: 60_000,
  });

  await page.reload();
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  await exportButton.click();
  await expect(page.getByText("خروجی‌های امروزت تموم شد")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "ساخت ۲ ثانیه اول" }),
  ).toBeDisabled();
});
