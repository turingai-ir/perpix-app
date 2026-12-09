import { expect, type Page } from "@playwright/test";

import { mockAuthenticatedSession } from "./auth-session";

export async function openAuthenticatedApp(page: Page): Promise<void> {
  await mockAuthenticatedSession(page);
  await page.route("**/api/v1/user/me", (route) =>
    route.fulfill({
      json: {
        email: "test@example.com",
        phone_number: "+989123456789",
        name: null,
        is_verified: true,
        scopes: [],
        default_wallet_uuid: null,
        is_active: true,
        created_at: "2026-10-18T00:00:00Z",
        updated_at: "2026-10-18T00:00:00Z",
      },
    }),
  );
  await page.route("**/api/v1/ai-task*", (route) =>
    route.fulfill({ json: { items: [], has_next: false } }),
  );
  for (const path of ["/api/v1/ai-task/events", "/api/v1/payment-events"]) {
    await page.route(`**${path}`, (route) =>
      route.fulfill({ contentType: "text/event-stream", body: "" }),
    );
  }
  await page.goto("/design-preview");
  await expect(page.locator("h1")).toBeVisible();
}
