import { expect, test } from "@playwright/test";
import { openAuthenticatedApp } from "../../../../__tests__/support/authenticated-app";

test("startup removes obsolete API caches and preserves editor drafts", async ({
  page,
}) => {
  await openAuthenticatedApp(page);
  await page.evaluate(async () => {
    const path = "/src/features/app-runtime/_tests/browser-store.ts";
    await (await import(/* @vite-ignore */ path)).seedOldCache();
  });
  await page.reload();
  await expect(page.locator("h1")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const path = "/src/features/app-runtime/_tests/browser-store.ts";
        return (await import(/* @vite-ignore */ path)).inspectStorage();
      }),
    )
    .toEqual({ keys: ["editor-snapshot:keep-draft"], draft: { layers: [1] } });
});
test("requests wait while offline and are sent once when the connection is back", async ({
  page,
}) => {
  await openAuthenticatedApp(page);
  const result = await page.evaluate(async () => {
    const path = "/src/features/app-runtime/_tests/browser-store.ts";
    return (
      await import(/* @vite-ignore */ path)
    ).exerciseDisconnectedRequests();
  });
  expect(result).toEqual({
    offline: { queries: 0, mutations: 0 },
    results: ["query", "mutation"],
    calls: { queries: 1, mutations: 1 },
  });
});
