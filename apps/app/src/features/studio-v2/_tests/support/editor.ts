import type { Page } from "@playwright/test";

export const openIconMenu = async (page: Page) => {
  await page.getByRole("button", { name: "المان‌ها" }).click();
  await page.getByRole("button", { name: "افزودن آیکون" }).click();
};

export const addIcon = async (page: Page, name: string) => {
  await openIconMenu(page);
  await page.getByRole("searchbox").fill(name);
  // The icons are painted on one canvas, filling from the right in this language: the first tile is its top right.
  const grid = page.getByTestId("icon-grid-canvas");
  const box = await grid.boundingBox();
  if (!box) throw new Error("no icon grid");
  await grid.click({ position: { x: box.width - 20, y: 20 } });
};
