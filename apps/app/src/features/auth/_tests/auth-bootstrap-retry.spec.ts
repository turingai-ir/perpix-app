import { expect, test } from "@playwright/test";
import { blankReactDocument } from "../../../../__tests__/support/blank-react-document";

type Harness = typeof import("./auth-reliability-harness");
const modulePath = "/src/features/auth/_tests/auth-reliability-harness.ts";

const SESSION = {
  headers: { "X-CSRF-TOKEN": "csrf" },
  json: { access_token: "restored", token_type: "bearer", expires_in: 900 },
};

test.beforeEach(async ({ context, page }) => {
  await context.routeWebSocket("**/*", (socket) => socket.close());
  await context.route("**/api/v1/**", (route) => route.abort());
  await page.route("**/auth-bootstrap-retry", (route) =>
    route.fulfill({ contentType: "text/html", body: blankReactDocument }),
  );
  await page.goto("/auth-bootstrap-retry");
});

const bootstrap = (page: import("@playwright/test").Page) =>
  page.evaluate(async (path) => {
    const h: Harness = await import(path);
    return h.manager.bootstrapSession();
  }, modulePath);

// What a phone that has just woken up meets: the first request or two go nowhere.
for (const [name, fail] of [
  ["a lost connection", "abort"],
  ["a gateway error", 502],
] as const) {
  test(`opening the app gets past ${name} by itself`, async ({ page }) => {
    let asked = 0;
    await page.route("**/api/v1/auth/csrf", (route) => {
      asked += 1;
      if (asked > 2) return route.fulfill({ json: { csrf_token: "csrf" } });
      return fail === "abort"
        ? route.abort()
        : route.fulfill({ status: fail, body: "" });
    });
    await page.route("**/api/v1/auth/refresh", (route) =>
      route.fulfill(SESSION),
    );

    expect(await bootstrap(page)).toBe("authenticated");
    expect(asked).toBe(3);
  });
}

test("a server that stays unreachable is reported after three tries", async ({
  page,
}) => {
  let asked = 0;
  await page.route("**/api/v1/auth/csrf", (route) => {
    asked += 1;
    return route.abort();
  });

  expect(await bootstrap(page)).toBe("unavailable");
  expect(asked).toBe(3);
});

test("an ended session is not asked about again", async ({ page }) => {
  let asked = 0;
  await page.route("**/api/v1/auth/csrf", (route) => {
    asked += 1;
    return route.fulfill({ status: 401, json: { detail: "no session" } });
  });

  expect(await bootstrap(page)).toBe("anonymous");
  expect(asked).toBe(1);
});
