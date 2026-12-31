import type { Page } from "@playwright/test";

const dock = (page: Page) =>
  page.getByRole("toolbar", { name: "ابزارهای ویدیو" });

/** Everything that can be done to what is selected. */
export const openEditTools = async (page: Page) => {
  await dock(page).getByRole("button", { name: "ویرایش", exact: true }).click();
};

const add = async (page: Page, kind: string) => {
  await dock(page).getByRole("button", { name: "افزودن", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: kind, exact: true })
    .click();
};

export const openIconMenu = async (page: Page) => {
  await add(page, "آیکون");
};

export const openTextMenu = async (page: Page) => {
  await add(page, "متن");
};

export const openBackgroundMenu = async (page: Page) => {
  await add(page, "پس‌زمینه");
};

export const openTimeline = async (page: Page) => {
  await page.getByRole("button", { name: "تایم‌لاین", exact: true }).click();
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
