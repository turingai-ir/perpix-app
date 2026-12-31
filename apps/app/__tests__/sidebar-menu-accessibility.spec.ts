import { expect, test } from "./fixtures/image-settings";

for (const viewport of [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
]) {
  test.describe(`mobile menu at ${viewport.width}px`, () => {
    test.use({ viewport });

    test("has a localized dialog name, contains focus and closes with Escape", async ({
      page,
    }) => {
      await page.goto("/");
      const trigger = page.getByRole("button", { name: "منو", exact: true });
      await trigger.click();
      const menu = page.getByRole("dialog", { name: "منو", exact: true });
      await expect(menu).toBeVisible();
      await expect(menu).toHaveAccessibleName("منو");
      await expect(menu.getByRole("navigation", { name: "منو" })).toBeVisible();
      await menu.getByRole("button", { name: "بستن" }).focus();
      await page.keyboard.press("Tab");
      // Tab from the last control lands on Base UI's focus guard, which moves focus back inside a frame later.
      await expect
        .poll(() =>
          menu.evaluate((element) => element.contains(document.activeElement)),
        )
        .toBe(true);
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
      await expect(trigger).toBeVisible();
    });
  });
}
