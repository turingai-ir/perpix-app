import { expect, test, type Page } from "@playwright/test";

import {
  BASIC,
  FREE,
  MAX,
  PRO,
  makePlan,
  mockShell,
} from "../../app-layout/_tests/mocks";

type Plan = ReturnType<typeof makePlan>;
const CAPTION_FREE = makePlan("caption-free", "Caption free", 0, true);
const CAPTION = makePlan("caption-month", "زیرنویس ماهانه", 10);
const CAPTION_TOP = makePlan("caption-year", "زیرنویس سالانه", 90);
const PAYMENT = "c0202000-0000-4000-8000-000000000001";

/** `null` answers as the server does for a user without any plan of that kind. */
async function mockPlans(
  page: Page,
  plans: { core?: Plan | null; caption?: Plan | null },
) {
  const now = Date.now();
  await page.route("**/api/v1/user/subscription/**", (route) => {
    const url = new URL(route.request().url());
    const isCaption = url.searchParams.get("kind") === "caption";
    if (url.pathname.endsWith("/plans")) {
      const items = isCaption
        ? [CAPTION_FREE, CAPTION, CAPTION_TOP]
        : [FREE, BASIC, PRO, MAX];
      return route.fulfill({ json: { items } });
    }
    const plan = isCaption ? plans.caption : plans.core;
    if (plan === null) {
      return route.fulfill({ status: 426, json: { detail: "no plan" } });
    }
    return route.fulfill({
      json: {
        uuid: "s",
        plan: plan ?? (isCaption ? CAPTION_FREE : FREE),
        is_default_plan: !plan,
        started_at: new Date(now - 864e5).toISOString(),
        expires_at: new Date(now + 20 * 864e5).toISOString(),
      },
    });
  });
}

async function openApp(
  page: Page,
  plans: Parameters<typeof mockPlans>[1],
  path = "/",
) {
  await mockShell(page);
  await mockPlans(page, plans);
  await page.goto(path);
}

const expectLook = async (page: Page, kind: string, tier: string) => {
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-plan-kind", kind);
  await expect(root).toHaveAttribute("data-plan-tier", tier);
};
const badges = (page: Page) => page.locator("[data-plan-badge]");

for (const [name, plans, kind, tier, names] of [
  ["no plan", {}, "free", "free", []],
  ["a middle plan", { core: PRO }, "core", "active", ["Pro"]],
  ["the highest plan", { core: MAX }, "core", "top", ["Max"]],
  ["subtitles only", { caption: CAPTION }, "caption", "active", [CAPTION.name]],
  [
    "subtitles, with no answer for the other",
    { core: null, caption: CAPTION_TOP },
    "caption",
    "top",
    [CAPTION_TOP.name],
  ],
  [
    "both",
    { core: PRO, caption: CAPTION },
    "dual",
    "active",
    ["Pro", CAPTION.name],
  ],
] as const) {
  test(`the app looks like ${name}`, async ({ page }) => {
    await openApp(page, plans);
    await expectLook(page, kind, tier);
    await expect(badges(page)).toHaveText([...names]);
  });
}

test("the side card shows the subtitle plan of a user who only has that", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openApp(page, { caption: CAPTION });
  const card = page.getByRole("region", { name: "اشتراک من" });
  await expect(card).toHaveAttribute("data-tone", "active");
  await expect(card.getByText(CAPTION.name)).toBeVisible();
});

test("the next start has the plan's colours before any answer, and signing out drops them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openApp(page, { caption: CAPTION_TOP });
  await expectLook(page, "caption", "top");

  await page.route("**/api/v1/user/subscription/**", (route) => route.abort());
  await page.goto("/", { waitUntil: "commit" });
  await expectLook(page, "caption", "top");

  await page.route("**/api/v1/auth/logout", (route) =>
    route.fulfill({ status: 204, body: "" }),
  );
  await page.getByRole("button", { name: /پروفایل من/ }).click();
  await page.getByRole("menuitem", { name: "خروج" }).click();
  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(page.locator("html")).not.toHaveAttribute("data-plan-kind");
});

const pageColor = (page: Page) =>
  page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--background"),
  );

test("obsidian is a subscriber's theme", async ({ page }) => {
  await openApp(page, { caption: CAPTION }, "/profile/settings");
  await expectLook(page, "caption", "active");
  const saved = page.waitForRequest(
    (request) =>
      request.method() === "PATCH" && request.url().endsWith("/user/me"),
  );
  await page.getByRole("button", { name: "تیره", exact: true }).click();
  const dark = await pageColor(page);
  await saved;
  await page.getByRole("button", { name: "ابسیدین", exact: true }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator("html")).toHaveAttribute(
    "data-surface",
    "obsidian",
  );
  expect(await pageColor(page)).not.toBe(dark);

  // The plan ends: the same choice is the plain dark theme again.
  await mockPlans(page, {});
  await page.reload();
  await expectLook(page, "free", "free");
  expect(await pageColor(page)).toBe(dark);
  await expect(
    page.getByRole("button", { name: "تیره", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("without a plan, obsidian leads to the plans and changes nothing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openApp(page, {}, "/profile/settings");
  const locked = page.getByRole("button", { name: "ابسیدین، مخصوص مشترک‌ها" });
  await locked.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-surface");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
});

async function returnFromBank(page: Page, bought: string | null) {
  await mockShell(page, { balance: 0 });
  await mockPlans(page, {
    caption: bought === "caption" ? CAPTION : undefined,
    core: bought === "core" ? PRO : undefined,
  });
  await page.route("**/api/v1/payment-executions/*", (route) =>
    route.fulfill({
      json: {
        id: PAYMENT,
        execution_uuid: PAYMENT,
        status: "SUCCEEDED",
        financial_status: "SUCCEEDED",
        fulfillment_status: "SUCCEEDED",
        requires_review: false,
        currency: "IRR",
        amount: "250000",
        payment_url: null,
      },
    }),
  );
  if (bought) {
    await page.addInitScript(
      ([uuid, kind]) =>
        localStorage.setItem(
          "perpix:plan-purchase",
          JSON.stringify({ executionUuid: uuid, kind }),
        ),
      [PAYMENT, bought],
    );
  }
  await page.goto(`/payment/verify/${PAYMENT}`);
  await expect(
    page.getByRole("heading", { name: "پرداخت تکمیل شد", exact: true }),
  ).toBeVisible();
}

test("a bought subtitle plan is welcomed in its colours and leads to the videos", async ({
  page,
}) => {
  await returnFromBank(page, "caption");
  const welcome = page.locator("[data-plan-welcome=caption]");
  await expect(welcome.getByRole("heading")).toContainText(CAPTION.name);
  await expectLook(page, "caption", "active");
  // Subtitles are not paid for from the wallet.
  await expect(page.locator("[data-wallet-next-step]")).toHaveCount(0);
  await welcome.getByRole("link", { name: "رفتن به ویدیوها" }).click();
  await expect(page).toHaveURL(/\/studio$/);
});

test("with an empty wallet, charging it is the one next step of a new plan", async ({
  page,
}) => {
  await returnFromBank(page, "core");
  const welcome = page.locator("[data-plan-welcome=core]");
  await expect(welcome).toBeVisible();
  await expect(page.locator("[data-wallet-next-step]")).toBeVisible();
  await expect(welcome.getByRole("link")).toHaveCount(0);
});

test("a wallet charge is not welcomed as a plan", async ({ page }) => {
  await returnFromBank(page, null);
  await expectLook(page, "free", "free");
  await expect(page.locator("[data-plan-welcome]")).toHaveCount(0);
});
