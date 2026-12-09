import { expect, test, type Page } from "@playwright/test";
import { mockAuthenticatedSession } from "../../../../__tests__/support/auth-session";

const openShell = async (page: Page) => {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const isApi = ["fetch", "xhr"].includes(route.request().resourceType());
    if (url.origin === "http://localhost:5173" && !isApi) {
      return route.continue();
    }
    return route.abort();
  });
  await mockAuthenticatedSession(page);
  await page.route("**/api/v1/user/me", (route) =>
    route.fulfill({
      json: {
        email: "user@example.com",
        phone_number: "09120000000",
        name: "امیر",
        is_verified: true,
        scopes: [],
        default_wallet_uuid: "wallet-1",
        is_active: true,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    }),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?fx=full");
  await expect(page.locator("main")).toBeVisible();
};

test("phone shell keeps the tab bar and runs the shared Pixi layer once", async ({
  page,
}) => {
  await openShell(page);
  const nav = page.getByRole("navigation", { name: "ناوبری اصلی" });
  await expect(nav).toBeVisible();
  await expect(page.locator("[data-fx-layer]")).toHaveCount(1);
  await expect(page.locator("html")).toHaveAttribute(
    "data-fx-state",
    "running",
  );
  await expect(page.locator("[data-fx-layer] canvas")).toHaveCount(1);
  await page.screenshot({ path: process.env.SHOT_DIR + "/home.png" });

  await nav.getByRole("link", { name: "گالری" }).click();
  await expect(page).toHaveURL(/\/gallery/);
  await expect(nav).toBeVisible();
  await expect(page.locator("[data-app-top-bar]")).toBeVisible();
  await expect(page.locator("[data-fx-layer]")).toHaveCount(1);
  await page.screenshot({ path: process.env.SHOT_DIR + "/gallery.png" });
});

test("lite tier and reduced motion never create a canvas", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openShell(page);
  await expect(page.getByRole("navigation", { name: "ناوبری اصلی" })).toBeVisible();
  await expect(page.locator("[data-fx-layer]")).toHaveCount(0);
});

const setOnline = (page: Page, online: boolean) =>
  page.evaluate((value) => {
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      get: () => value,
    });
    window.dispatchEvent(new Event(value ? "online" : "offline"));
  }, online);

test("going offline shows the banner without touching the shell", async ({
  page,
}) => {
  await openShell(page);
  await expect(page.locator("[data-offline-banner]")).toHaveCount(0);
  await setOnline(page, false);
  await expect(page.locator("[data-offline-banner]")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "ناوبری اصلی" })).toBeVisible();
  await setOnline(page, true);
  await expect(page.locator("[data-offline-banner]")).toHaveCount(0);
});
