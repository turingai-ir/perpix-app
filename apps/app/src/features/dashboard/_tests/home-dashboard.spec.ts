import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import {
  mockAnonymousSession,
  mockAuthenticatedSession,
} from "../../../../__tests__/support/auth-session";

const mockDashboardApi = async (page: Page) => {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (
      url.origin === "http://localhost:5173" &&
      route.request().method() === "GET" &&
      !["fetch", "xhr"].includes(route.request().resourceType()) &&
      !url.pathname.startsWith("/api/")
    ) {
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
  await page.route("**/api/v1/wallet", (route) =>
    route.fulfill({
      json: {
        wallet_uuid: "wallet-1",
        owner_user_uuid: "user-1",
        name: "کیف پول اصلی",
        balance_usdmicro: 248000,
        is_active: true,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    }),
  );
  await page.route("**/api/v1/user/subscription/active**", (route) =>
    route.fulfill({
      json: {
        uuid: "subscription-1",
        started_at: "2026-08-01T00:00:00Z",
        expires_at: "2026-10-01T00:00:00Z",
        plan: {
          uuid: "plan-1",
          name: "pro",
          display_name: "حرفه‌ای",
          description: "پلن حرفه‌ای",
          scopes: [],
          allowed_models: ["flux-pro"],
          base_price_usdmicro: 0,
          discounted_price_usdmicro: 0,
          duration_days: 30,
          balance_gift_amount_usdmicro: 0,
          meta: null,
          is_active: true,
          is_recommended: true,
          is_default: false,
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        },
      },
    }),
  );
  await page.route("**/api/v1/wallet/transactions**", (route) =>
    route.fulfill({
      json: {
        wallet_uuid: "wallet-1",
        owner_user_uuid: "user-1",
        transactions: [],
        has_next: false,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    }),
  );
  await page.route("**/api/v1/ai-task**", (route) =>
    route.fulfill({
      json: {
        items: [
          {
            uuid: "task-1",
            task_type: "IMAGE",
            created_at: "2026-09-09T10:00:00Z",
            updated_at: "2026-09-09T10:01:00Z",
            messages: [
              {
                uuid: "message-1",
                ai_model_uuid: "model-1",
                ai_model_config: {},
                task_status: "SUCCESS",
                message: null,
                role: "ASSISTANT",
              },
            ],
          },
        ],
        has_next: false,
      },
    }),
  );
  await page.route("**/api/v1/ai-registry/models**", (route) => {
    const model = {
      uuid: "model-1",
      model_owner: "BLACK_FOREST_LABS",
      name: "flux-pro",
      display_name: "FLUX Pro",
      description: "مدل حرفه‌ای تصویر",
      icon_url: null,
      tags: ["image"],
      supported_inputs: ["TEXT"],
      supported_outputs: ["IMAGE", "VIDEO"],
      min_cost: 12000,
      max_cost: 28000,
    };
    if (new URL(route.request().url()).pathname.endsWith("/model-1")) {
      return route.fulfill({
        json: {
          ...model,
          modes: {
            default: {
              value: "default",
              config_schema: {
                $id: "dashboard-draft-test",
                type: "object",
                additionalProperties: false,
                required: ["prompt"],
                properties: {
                  prompt: { type: "string", minLength: 3 },
                },
              },
            },
          },
          canonical_ui_schema: {
            selectors: [],
            elements: [{ type: "Control", scope: "#/properties/prompt" }],
          },
        },
      });
    }
    return route.fulfill({ json: [model] });
  });
  await page.route("**/api/v1/file-manager/user-files**", (route) =>
    route.fulfill({
      json: {
        files: [
          {
            file_name: "campaign.png",
            file_size: 1024,
            content_type: "image/png",
            is_public: false,
            created_at: "2026-09-09T10:00:00Z",
            updated_at: "2026-09-09T10:00:00Z",
            expire_at: null,
            uuid: "file-1",
          },
        ],
        has_next: false,
      },
    }),
  );
  await page.route("**/api/v1/file-manager/files/presigned-urls", (route) =>
    route.fulfill({
      json: {
        files: [
          {
            file_uuid: "file-1",
            preview_url:
              "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E",
            download_url: "#",
          },
        ],
      },
    }),
  );
  await page.route("**/api/v1/ai-task/events", (route) =>
    route.fulfill({ status: 200, contentType: "text/event-stream", body: "" }),
  );
};

for (const surface of [
  { name: "profile", path: "/profile/settings", heading: "اینجا حساب خودته" },
  { name: "login", path: "/auth/login", heading: "از همین‌جا شروع کن" },
]) {
  test(`keeps branded ${surface.name} surfaces usable across screen sizes`, async ({
    page,
  }) => {
    await mockDashboardApi(page);
    if (surface.name === "login") {
      await mockAnonymousSession(page);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const viewport of [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(surface.path);
      await expect(
        page.getByRole("heading", { name: surface.heading }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await page.screenshot({
        path: test.info().outputPath(`${surface.name}-${viewport.width}.png`),
        animations: "disabled",
        fullPage: true,
      });
    }
  });
}

test("turns video generation into an immersive persistent workspace", async ({
  page,
}, testInfo) => {
  await mockDashboardApi(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  const videoConfig = JSON.parse(
    readFileSync(
      new URL(
        "../../../../__tests__/fixtures/seedance-video-config.json",
        import.meta.url,
      ),
      "utf8",
    ),
  ) as { canonical_ui_schema: unknown; modes: Record<string, unknown> };
  const videoModel = {
    uuid: "model-1",
    model_owner: "BYTEDANCE",
    name: "BYTEDANCE_SEEDANCE_2_POINT_5",
    display_name: "Seedance dashboard fixture",
    description: "Mocked dashboard video model",
    icon_url: null,
    tags: ["video"],
    supported_inputs: ["TEXT", "IMAGE"],
    supported_outputs: ["VIDEO"],
    min_cost: 10000,
    max_cost: 100000,
    ...videoConfig,
  };
  await page.route("**/api/v1/ai-registry/models**", (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/model-1")) {
      return route.fulfill({ json: videoModel });
    }
    return route.fulfill({ json: [videoModel] });
  });
  await page.route("**/api/v1/user/subscription/active**", (route) =>
    route.fulfill({
      json: {
        uuid: "video-subscription",
        plan: {
          uuid: "video-plan",
          name: "pro",
          display_name: "حرفه‌ای",
          scopes: ["ai_task:write"],
          allowed_models: ["BYTEDANCE_SEEDANCE_2_POINT_5"],
          is_active: true,
        },
      },
    }),
  );
  let submittedConfig: Record<string, unknown> = {
    prompt: "حرکت آرام دوربین به سمت یک شهر در مه",
  };
  const videoTask = () => ({
    uuid: "video-generation-task",
    task_type: "VIDEO",
    created_at: "2026-09-15T20:00:00Z",
    updated_at: "2026-09-15T20:01:00Z",
    messages: [
      {
        uuid: "video-user-message",
        role: "USER",
        message: submittedConfig.prompt,
        ai_model_uuid: "model-1",
        ai_model_config: submittedConfig,
      },
      {
        uuid: "video-assistant-message",
        role: "ASSISTANT",
        task_status: "IN_PROGRESS",
        ai_model_uuid: "model-1",
        ai_model_config: submittedConfig,
      },
    ],
  });
  await page.route("**/api/v1/ai-task/video-generation-task", (route) =>
    route.fulfill({ json: videoTask() }),
  );
  await page.route(
    "**/api/v1/ai-task/result/video-assistant-message",
    (route) => route.fulfill({ json: videoTask().messages[1] }),
  );
  await page.route("**/api/v1/ai-task/generate", async (route) => {
    const request = route.request().postDataJSON() as {
      ai_model_config: Record<string, unknown>;
    };
    submittedConfig = request.ai_model_config;
    await route.fulfill({ json: videoTask() });
  });

  await page.goto("http://localhost:5173/generation/video");
  await expect(page.locator('[data-video-cinema="idle"]')).toBeVisible();
  const composer = page.locator("[data-generation-composer]");
  await expect(composer).toBeInViewport();

  await page.locator("textarea").fill("حرکت آرام دوربین به سمت یک شهر در مه");
  await composer.getByRole("button", { name: "بسازش", exact: true }).click();
  await expect(page.locator('[data-message-role="user"]')).toBeVisible();
  const generationPortal = page.locator("[data-video-generation-portal]");
  await expect(generationPortal).toBeVisible();
  await expect(page.locator('[data-video-cinema="rendering"]')).toBeVisible();
  await expect(composer).toBeInViewport();

  // Resizing must target the persisted session after the optimistic turn remounts.
  await expect(page).toHaveURL(/\/generation\/video\/video-generation-task$/);
  await expect(page.locator("#video-assistant-message")).toBeVisible();

  for (const viewport of [
    { width: 375, height: 812 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    await composer.scrollIntoViewIfNeeded();
    await expect(composer).toBeInViewport();
    // The narrow layout places the composer before the scrollable timeline.
    await generationPortal.scrollIntoViewIfNeeded();
    await expect(generationPortal).toBeInViewport();
    const pageWidth = await page.evaluate(() => ({
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
    }));
    expect(pageWidth.scroll).toBe(pageWidth.client);
    await page.screenshot({
      path: testInfo.outputPath(`video-workspace-${viewport.width}.png`),
      animations: "disabled",
    });
  }
});

test("low-memory devices start on the lite visual tier", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "deviceMemory", { get: () => 2 });
  });
  await mockDashboardApi(page);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-fx", "lite");
});

test("shows the native dashboard with launchpad, sections and tab bar", async ({
  page,
}) => {
  await mockDashboardApi(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByText("امیر").first()).toBeVisible();
  await expect(page.locator("[data-dashboard-primary-action]")).toHaveCount(3);
  await expect(
    page.getByRole("navigation", { name: "ناوبری اصلی" }),
  ).toBeVisible();
  const widths = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(widths.scroll).toBe(widths.client);
});

test("dashboard content fits a 340px phone without sideways overflow", async ({
  page,
}) => {
  await mockDashboardApi(page);
  await page.setViewportSize({ width: 340, height: 740 });
  await page.goto("/");
  await expect(page.locator("[data-dashboard-primary-action]")).toHaveCount(3);

  // The scroll viewport clips overflow, so measure the page box and every launchpad tile.
  const boxes = await page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        "[data-dashboard-page] > div, [data-dashboard-primary-action]",
      ),
    ].map((el) => {
      const { left, right } = el.getBoundingClientRect();
      return { left: Math.round(left), right: Math.round(right) };
    }),
  );
  for (const box of boxes) {
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(340);
  }

  // Every tab, and the lit pill under the active one, stays inside the tab list.
  const tabFit = await page.evaluate(() => {
    const list = document.querySelector("[data-slot=tabs-list]");
    if (!list) return null;
    const bounds = list.getBoundingClientRect();
    return [
      ...list.querySelectorAll("[role=tab], [data-slot=tabs-indicator]"),
    ].map((el) => {
      const { left, right } = el.getBoundingClientRect();
      return left >= bounds.left - 1 && right <= bounds.right + 1;
    });
  });
  expect(tabFit).not.toBeNull();
  expect(tabFit).not.toContain(false);
});

for (const [mode, path] of [
  ["image", "/generation/image"],
  ["video", "/generation/video"],
  ["studio", "/studio"],
] as const) {
  test(`launchpad tile opens ${mode}`, async ({ page }) => {
    await mockDashboardApi(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page
      .locator(`[data-dashboard-primary-action][data-mode="${mode}"]`)
      .click();
    await expect(page).toHaveURL(new RegExp(`${path}`));
  });
}

test("a failing section shows a calm inline retry while the page stays usable", async ({
  page,
}) => {
  await mockDashboardApi(page);
  await page.route("**/api/v1/file-manager/user-files**", (route) =>
    route.fulfill({ status: 500, json: { detail: "boom" } }),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const inline = page.locator('[data-error-state="inline"]').first();
  await expect(inline).toBeVisible();
  await expect(inline.getByRole("button")).toBeVisible();
  await expect(page.locator("[data-dashboard-primary-action]")).toHaveCount(3);
  await expect(
    page.getByRole("navigation", { name: "ناوبری اصلی" }),
  ).toBeVisible();
});

test("lite tier keeps the dashboard and never starts the Pixi layer", async ({
  page,
}) => {
  await mockDashboardApi(page);
  await page.goto("/?fx=lite");
  await expect(page.locator("html")).toHaveAttribute("data-fx", "lite");
  await expect(page.locator("[data-dashboard-primary-action]")).toHaveCount(3);
  await expect(page.locator("[data-fx-layer]")).toHaveCount(0);
});
