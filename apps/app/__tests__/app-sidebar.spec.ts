import { type Page } from "@playwright/test";
import { loadEnv } from "vite";
import { expect, test } from "./fixtures/image-settings";
import { mockAuthenticatedSession } from "./support/auth-session";
import { mockAppShellApis } from "../src/features/auth/_tests/support";

const telegramSupportUrl = loadEnv(
  process.env.PERPIX_TEST_MODE ?? "development",
  process.cwd(),
  "VITE_APP_TELEGRAM_SUPPORT",
).VITE_APP_TELEGRAM_SUPPORT;

const createImage = (page: Page) =>
  page.getByRole("button", { name: "ساخت تصویر", exact: true });

test.describe("App sidebar", () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page);
    await mockAuthenticatedSession(page);
  });

  test("recovers from an initial user read failure through localized retry", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    let shouldFail = true;
    let userRequests = 0;
    let releaseUserRead: () => void = () => undefined;
    const userReadGate = new Promise<void>((resolve) => {
      releaseUserRead = resolve;
    });
    await page.route("**/api/v1/user/me", async (route) => {
      userRequests += 1;
      if (shouldFail) {
        await route.fulfill({ status: 503, json: {} });
        return;
      }
      await userReadGate;
      await route.fulfill({
        json: {
          email: null,
          phone_number: "+989123456789",
          name: null,
          is_verified: true,
          scopes: [],
          default_wallet_uuid: null,
          is_active: true,
          created_at: "2026-10-18T00:00:00Z",
          updated_at: "2026-10-18T00:00:00Z",
        },
      });
    });

    try {
      await page.goto("/");
      const errorMessage = page.getByText("اطلاعات حساب بارگذاری نشد");
      const retryButton = page.getByRole("button", {
        name: "تلاش دوباره",
        exact: true,
      });
      await expect(errorMessage).toBeVisible();
      await expect(retryButton).toBeVisible();
      await expect(createImage(page)).toHaveCount(0);
      const failedRequests = userRequests;

      shouldFail = false;
      await retryButton.click();
      await expect(errorMessage).toBeHidden();
      releaseUserRead();
      await expect(createImage(page)).toBeVisible();
      await expect(
        page.getByRole("link", { name: "گالری", exact: true }),
      ).toBeVisible();
      await expect(retryButton).toBeHidden();
      expect(userRequests).toBeGreaterThan(failedRequests);
    } finally {
      releaseUserRead();
    }
  });

  test("keeps a menu within reach when the window changes size", async ({
    page,
  }) => {
    const gallery = page.getByRole("link", { name: "گالری", exact: true });
    const menu = page.getByRole("button", { name: "منو", exact: true });
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto("/");
    await menu.click();
    await expect(page.locator('[data-slot="sheet-content"]')).toBeVisible();

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator("aside")).toBeVisible();
    await gallery.focus();
    await expect(gallery).toBeFocused();

    await page.setViewportSize({ width: 800, height: 900 });
    await expect(menu).toBeVisible();
    await expect(page.locator('[data-slot="sheet-content"]')).toHaveCount(0);
  });

  test("loads the pricing sheet when it is first opened", async ({ page }) => {
    await page.route("**/api/v1/user/subscription/active**", (route) =>
      route.fulfill({
        json: {
          uuid: "free-subscription",
          plan: {
            uuid: "free-plan",
            name: "free",
            display_name: "Free",
            is_default: true,
            scopes: [],
            allowed_models: [],
            meta: {},
          },
        },
      }),
    );
    const pricingRequests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/features/pricing/components/pricing.tsx")) {
        pricingRequests.push(request.url());
      }
    });

    await page.goto("/");
    const upgradeButton = page.getByRole("button", { name: "خرید اشتراک" });
    await expect(upgradeButton).toBeVisible();
    expect(pricingRequests).toHaveLength(0);

    await upgradeButton.click();
    await expect(
      page.getByRole("dialog", { name: "همهٔ مدل‌ها رو باز کن" }),
    ).toBeVisible();
    expect(pricingRequests).toHaveLength(1);

    await page
      .getByRole("button", { name: "بستن", exact: true })
      .last()
      .click();
    await expect(
      page.getByRole("dialog", { name: "همهٔ مدل‌ها رو باز کن" }),
    ).toBeHidden();
    await upgradeButton.click();
    await expect(
      page.getByRole("dialog", { name: "همهٔ مدل‌ها رو باز کن" }),
    ).toBeVisible();
    expect(pricingRequests).toHaveLength(1);
  });

  test("provides the configured Telegram support option", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("button", { name: "پشتیبانی چت" }),
    ).toBeHidden();

    const telegramSupportLink = page.getByRole("link", {
      name: "پشتیبانی تلگرام",
    });
    await expect(telegramSupportLink).toBeVisible();
    await expect(telegramSupportLink).toHaveAttribute(
      "href",
      telegramSupportUrl,
    );
    await expect(telegramSupportLink).toHaveAttribute("target", "_blank");
  });

  test("lets a user without a subscription charge the wallet", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "شارژ کیف پول" }).click();

    const dialog = page.getByRole("dialog", { name: "شارژ کیف پول" });
    await expect(dialog.getByLabel("تعداد توکن")).toBeVisible();
    await expect(page.getByText("اول اشتراکت رو بخر")).toHaveCount(0);
  });

  test("visually separates the sidebar from the app content", async ({
    page,
  }) => {
    await page.goto("/");

    const sidebar = page.locator("aside").filter({
      has: page.getByRole("link", { name: "گالری", exact: true }),
    });
    const header = page.locator("header");

    await expect(sidebar).toBeVisible();
    await expect(header).toBeVisible();

    const [sidebarBackground, headerBackground, sidebarShadow] =
      await Promise.all([
        sidebar.evaluate(
          (element) => getComputedStyle(element).backgroundColor,
        ),
        header.evaluate((element) => getComputedStyle(element).backgroundColor),
        sidebar.evaluate((element) => getComputedStyle(element).boxShadow),
      ]);

    expect(sidebarBackground).not.toBe(headerBackground);
    expect(sidebarShadow).not.toBe("none");
  });

  test("makes the home creation controls keyboard-accessible", async ({
    page,
  }) => {
    await page.goto("/");

    const createVideo = page.getByRole("button", { name: "ساخت ویدیو" });
    await createImage(page).focus();
    await expect(createImage(page)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(createVideo).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/generation\/video$/);
    await page.goBack();
    await createImage(page).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/generation\/image$/);
  });

  test("identifies the active destination", async ({ page }) => {
    await page.goto("/generation/image");

    await expect(
      page.locator("aside").getByRole("link", { name: "ساخت عکس" }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("renders the mobile sidebar above its overlay inside the iPhone viewport", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 440, height: 956 });
    await page.goto("/");

    const sidebarSheet = page.locator('[data-slot="sheet-content"]');
    await page.getByRole("button", { name: "منو", exact: true }).click();
    await expect(sidebarSheet).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "منو", exact: true }).click();

    const sidebarOverlay = page.locator('[data-slot="sheet-overlay"]');
    await expect(sidebarSheet).toBeVisible();
    await expect(sidebarSheet).toHaveCSS("transform", "none");

    const dimensions = await sidebarSheet.evaluate((element) => ({
      position: getComputedStyle(element).position,
      left: element.getBoundingClientRect().left,
      right: element.getBoundingClientRect().right,
      top: element.getBoundingClientRect().top,
      clientWidth: element.clientWidth,
      overflowX: getComputedStyle(element).overflowX,
      scrollWidth: element.scrollWidth,
      viewportWidth: window.innerWidth,
    }));
    const layers = await Promise.all([
      sidebarSheet.evaluate((element) =>
        Number(getComputedStyle(element).zIndex),
      ),
      sidebarOverlay.evaluate((element) =>
        Number(getComputedStyle(element).zIndex),
      ),
    ]);

    expect(dimensions.position).toBe("fixed");
    expect(layers[0]).toBeGreaterThan(layers[1]);
    expect(dimensions.top).toBe(0);
    expect(dimensions.left).toBeGreaterThanOrEqual(0);
    expect(dimensions.right).toBeLessThanOrEqual(dimensions.viewportWidth);
    expect(dimensions.clientWidth).toBeLessThanOrEqual(
      dimensions.viewportWidth,
    );
    expect(dimensions.scrollWidth).toBe(dimensions.clientWidth);
    expect(dimensions.overflowX).toBe("hidden");
  });

  for (const viewport of [
    { width: 375, height: 812 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    test(`opens the profile from the sidebar at ${viewport.width}px`, async ({
      page,
    }) => {
      await mockAppShellApis(page);
      await page.setViewportSize(viewport);
      await page.goto("/");

      if (viewport.width < 1024) {
        await page.getByRole("button", { name: "منو", exact: true }).click();
      }

      const sidebar =
        viewport.width < 1024
          ? page.locator('[data-slot="sheet-content"]')
          : page.locator("aside");
      await sidebar.locator('[data-slot="dropdown-menu-trigger"]').click();
      await page.getByRole("menuitem", { name: "مدیریت حساب" }).click();

      await expect(page).toHaveURL(/\/profile\/settings$/);
      const profileNav = page.getByRole("navigation", {
        name: "بخش‌های پروفایل",
      });
      await expect(
        profileNav.locator('a[href="/profile/wallet-transactions"]'),
      ).toBeVisible();
      await expect(profileNav.locator('[aria-current="page"]')).toHaveText(
        "تنظیمات حساب",
      );
      expect(
        await profileNav.evaluate((nav) => nav.scrollWidth <= nav.clientWidth),
      ).toBe(true);
    });
  }

  test.describe("touch profile menu", () => {
    test.use({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 375, height: 812 },
    });

    test("opens the profile with taps", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: "منو", exact: true }).tap();

      const profileButton = page.locator(
        '[data-slot="sheet-content"] [data-slot="dropdown-menu-trigger"]',
      );
      await profileButton.tap();
      const profileMenu = page.locator('[data-slot="dropdown-menu-content"]');
      const sheet = page.locator('[data-slot="sheet-content"]');
      const [menuLayer, sheetLayer] = await Promise.all([
        profileMenu.evaluate((element) =>
          Number(getComputedStyle(element).zIndex),
        ),
        sheet.evaluate((element) => Number(getComputedStyle(element).zIndex)),
      ]);
      expect(menuLayer).toBeGreaterThan(sheetLayer);
      await page.getByRole("menuitem", { name: "مدیریت حساب" }).tap();

      await expect(page).toHaveURL(/\/profile\/settings$/);
    });
  });
});

async function mockApi(page: Page) {
  await page.route("https://widget.ila.chat/**", async (route) => {
    await route.fulfill({
      contentType: "application/javascript",
      body: "",
    });
  });

  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (
      request.method() === "GET" &&
      url.pathname.startsWith("/api/v1/ai-registry/models")
    ) {
      await route.fallback();
      return;
    }

    if (request.method() === "GET" && url.pathname === "/api/v1/user/me") {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ uuid: "user-1", mobile: "09120000000" }),
      });
      return;
    }

    if (request.method() === "GET" && url.pathname === "/api/v1/wallet") {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          wallet_uuid: "wallet-1",
          balance_usdmicro: 1_000_000,
        }),
      });
      return;
    }

    if (
      request.method() === "GET" &&
      url.pathname === "/api/v1/user/subscription/active"
    ) {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          uuid: "subscription-1",
          plan: {
            uuid: "plan-1",
            name: "free",
            display_name: "Free",
            description: null,
            scopes: [],
            allowed_models: [],
            price_usdmicro: 0,
            duration_days: 0,
            balance_gift_amount_usdmicro: null,
            is_default: true,
            meta: {},
          },
        }),
      });
      return;
    }

    if (request.method() === "GET" && url.pathname === "/api/v1/ai-task") {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ items: [], has_next: false }),
      });
      return;
    }

    if (
      request.method() === "GET" &&
      url.pathname === "/api/v1/ai-task/events"
    ) {
      await route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        body: "",
      });
      return;
    }

    if (url.pathname.startsWith("/api/")) {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({ items: [], has_next: false }),
      });
      return;
    }

    await route.fallback();
  });
}
