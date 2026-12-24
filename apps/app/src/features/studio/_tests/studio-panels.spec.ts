import { expect, test, type Page } from "@playwright/test";

import {
  addIcon,
  openBackgroundMenu,
  openEditTools,
  openIconMenu,
} from "./support/editor";
import { mockStudio } from "./support/mock-studio";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

const openEditor = async (page: Page) => {
  const studio = await mockStudio(page, [
    { uuid: "a", title: "پوستر", width: 1080, height: 1350 },
  ]);
  await page.goto("/studio/a");
  await expect(page.locator("figure")).toBeVisible();
  return studio;
};

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test("the icon search starts empty however the panel was left", async ({
  page,
}) => {
  await openEditor(page);
  const search = page.getByRole("searchbox");

  // Left by picking an icon.
  await addIcon(page, "heart");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await openIconMenu(page);
  await expect(search).toHaveValue("");

  // Left by the button under it.
  await search.fill("star");
  await button(page, "بستن").last().click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await openIconMenu(page);
  await expect(search).toHaveValue("");
});

test("a design stops playing when something is added or a video is made of it", async ({
  page,
}) => {
  await openEditor(page);
  await addIcon(page, "heart");

  await button(page, "پخش").click();
  await expect(button(page, "توقف")).toBeVisible();
  await openBackgroundMenu(page);
  await button(page, "بستن").last().click();
  await expect(button(page, "پخش")).toBeVisible();

  await button(page, "پخش").click();
  await expect(button(page, "توقف")).toBeVisible();
  await button(page, "خروجی").click();
  // The bar is behind the panel, out of the accessibility tree.
  await expect(page.locator('button[aria-label="توقف"]')).toHaveCount(0);
  await expect(page.locator('button[aria-label="پخش"]')).not.toHaveCount(0);
});

test("previewing an animation plays it and leaves the timeline closed", async ({
  page,
}) => {
  await openEditor(page);
  await addIcon(page, "heart");
  await openEditTools(page);
  await page.getByRole("button", { name: /انیمیشن/ }).click();
  await button(page, "پیش‌نمایش").click();
  await expect(button(page, "توقف")).toBeVisible();
  await expect(page.getByTestId("timeline")).toHaveCount(0);
});

test("a run of colours from the picker is undone as one step", async ({
  page,
}) => {
  const { saved } = await openEditor(page);
  await addIcon(page, "heart");
  const color = () =>
    (saved.at(-1)?.document as { objects?: Array<{ color: string }> })
      ?.objects?.[0]?.color;
  await expect.poll(color).toBeTruthy();
  const before = color();

  await button(page, "رنگ").first().click();
  const picker = page.getByRole("dialog").locator('input[type="color"]');
  for (const next of ["#111111", "#222222", "#333333"]) await picker.fill(next);
  await button(page, "بستن").last().click();
  await expect.poll(color).toBe("#333333");

  await button(page, "برگرداندن").click();
  await expect.poll(color).toBe(before);
});
