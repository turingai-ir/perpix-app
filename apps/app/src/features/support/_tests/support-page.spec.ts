import { expect, test, type Page } from "@playwright/test";

import { mockAuthenticatedSession } from "../../../../__tests__/support/auth-session";

const PHOTO = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

const message = (uuid: string, patch: object) => ({
  uuid,
  sender: "team",
  text: "",
  file_uuid: null,
  photo_status: null,
  client_key: null,
  created_at: "2027-01-01T10:00:00Z",
  ...patch,
});

interface Server {
  enabled: boolean;
  failNextSend: boolean;
  messages: ReturnType<typeof message>[];
  sent: { client_key: string; text: string; file_uuid: string | null }[];
  uploads: number;
  read: number;
  unread: number;
}

async function mockApi(page: Page, patch: Partial<Server> = {}) {
  const server: Server = {
    enabled: true,
    failNextSend: false,
    messages: [],
    sent: [],
    uploads: 0,
    read: 0,
    unread: 0,
    ...patch,
  };
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const isAsset =
      url.origin === "http://localhost:5173" &&
      route.request().method() === "GET" &&
      !["fetch", "xhr"].includes(route.request().resourceType()) &&
      !url.pathname.startsWith("/api/");
    return isAsset ? route.continue() : route.abort();
  });
  await mockAuthenticatedSession(page);
  await page.route("**/api/v1/user/me", (route) =>
    route.fulfill({
      json: {
        email: "user@example.com",
        name: "user",
        is_verified: true,
        is_active: true,
        scopes: [],
        default_wallet_uuid: "wallet-1",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    }),
  );
  await page.route("**/api/v1/support/unread", (route) =>
    route.fulfill({
      json: { count: server.unread, enabled: server.enabled },
    }),
  );
  await page.route("**/api/v1/support/messages/read", (route) => {
    server.read += 1;
    server.unread = 0;
    return route.fulfill({ status: 204 });
  });
  await page.route("**/api/v1/support/messages", (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({
        json: {
          items: server.messages,
          has_next: false,
          enabled: server.enabled,
        },
      });
    const body = route.request().postDataJSON() as Server["sent"][number];
    server.sent.push(body);
    if (server.failNextSend) {
      server.failNextSend = false;
      return route.fulfill({ status: 503, json: { detail: "الان نشد" } });
    }
    const saved = message(`m${server.sent.length}`, {
      sender: "user",
      text: body.text,
      client_key: body.client_key,
    });
    server.messages.unshift(saved);
    return route.fulfill({ status: 201, json: saved });
  });
  await page.route("**/api/v1/support/uploads", (route) => {
    server.uploads += 1;
    return route.fulfill({ json: { uuid: "file-new" } });
  });
  // Every asked photo is gone, as after the week it is kept.
  await page.route("**/api/v1/file-manager/files/presigned-urls", (route) =>
    route.fulfill({ json: { files: [] } }),
  );
  return server;
}

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("a message and a photo are sent, and a refused one is sent again as the same", async ({
  page,
}) => {
  const server = await mockApi(page, { failNextSend: true, unread: 2 });
  server.messages = [
    message("t2", { file_uuid: "file-old", photo_status: "ready" }),
    message("t1", { text: "سلام، بفرمایید" }),
  ];
  await page.goto("/support");

  await expect(page.getByText("سلام، بفرمایید")).toBeVisible();
  await expect(page.getByText("این عکس منقضی شده")).toBeVisible();
  await expect.poll(() => server.read).toBe(1);

  await page.locator('input[type="file"]').setInputFiles({
    name: "a.png",
    mimeType: "image/png",
    buffer: PHOTO,
  });
  await page.getByRole("textbox").fill("این خطا رو می‌بینم");
  await page.getByRole("button", { name: "ارسال" }).click();

  await expect(page.getByText("ارسال نشد")).toBeVisible();
  await page.getByRole("button", { name: "تلاش دوباره" }).click();
  await expect(page.getByText("ارسال نشد")).toBeHidden();
  await expect(page.getByText("این خطا رو می‌بینم")).toHaveCount(1);

  expect(server.uploads).toBe(1);
  expect(server.sent).toHaveLength(2);
  expect(server.sent[1]).toEqual(server.sent[0]);
  expect(server.sent[0].file_uuid).toBe("file-new");
  await page.screenshot({ path: test.info().outputPath("chat.png") });
});

test("a file that is no photo is refused before it is sent", async ({
  page,
}) => {
  const server = await mockApi(page);
  await page.goto("/support");

  await page.locator('input[type="file"]').setInputFiles({
    name: "a.gif",
    mimeType: "image/gif",
    buffer: PHOTO,
  });

  await expect(page.getByRole("alert")).toContainText("JPG");
  await expect(page.getByRole("button", { name: "ارسال" })).toBeDisabled();
  expect(server.uploads).toBe(0);
});

test("with support off, the history stays and nothing can be written", async ({
  page,
}) => {
  await mockApi(page, {
    enabled: false,
    messages: [message("t1", { text: "پیام قدیمی" })],
  });
  await page.goto("/support");

  await expect(page.getByText("پیام قدیمی")).toBeVisible();
  await expect(page.getByText("فعلاً از این‌جا نمی‌شه پیام فرستاد.")).toBeVisible();
  await expect(page.getByRole("textbox")).toHaveCount(0);
});
