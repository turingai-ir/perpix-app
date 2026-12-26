import { expect, test } from "@playwright/test";
import { mockAuthenticatedSession } from "../../../../__tests__/support/auth-session";

const walletUuid = "c0202000-0000-4000-8000-000000000002";
const executionUuid = "c0202000-0000-4000-8000-000000000003";
const intentUuid = "c0202000-0000-4000-8000-000000000005";

for (const delayedDetails of [false, true]) {
  test(`wallet checkout waits for details: ${delayedDetails}`, async ({
    page,
  }) => {
    await mockAuthenticatedSession(page);
    await page.route("**/api/v1/user/me", (route) =>
      route.fulfill({
        json: { uuid: "user-1", name: "Test", email: "test@example.com" },
      }),
    );
    await page.route("**/api/v1/wallet", (route) =>
      route.fulfill({
        json: {
          wallet_uuid: walletUuid,
          balance_usdmicro: 1000,
          is_active: true,
        },
      }),
    );
    await page.route("**/api/v1/wallet/topup-policy", (route) =>
      route.fulfill({
        json: {
          min_amount_usdmicro: 10_000,
          max_amount_usdmicro: 1_000_000_000,
          tiers: [{ from_amount_usdmicro: 0, discount_percent: 0 }],
        },
      }),
    );
    await page.route("**/api/v1/currency-exchange-rate", (route) =>
      route.fulfill({
        json: {
          from_currency: "USD",
          to_currency: "IRR",
          value: "2009000",
          irr_per_usd: 2_009_000,
          date: "2026-12-26T00:00:00Z",
        },
      }),
    );
    await page.route("**/api/v1/user/subscription/active**", (route) =>
      route.fulfill({ json: { plan: { uuid: "plan-1", is_default: false } } }),
    );
    await page.route("**/api/v1/payment-events", (route) =>
      route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        body: ": connected\n\n",
      }),
    );
    let releaseDetails: () => void = () => {};
    const detailsReady = new Promise<void>((resolve) => {
      releaseDetails = resolve;
    });
    if (delayedDetails) await page.clock.install();
    await page.route(
      `**/api/v1/payment-intents/${intentUuid}/details`,
      async (route) => {
        if (delayedDetails) await detailsReady;
        return route.fulfill({
          json: {
            id: intentUuid,
            currency: "IRR",
            base_amount: "20090",
            tax_amount: "2010",
            total_amount: "22100",
            base_amount_usdmicro: "10000",
            tax_amount_usdmicro: "1000",
            total_amount_usdmicro: "11000",
          },
        });
      },
    );
    let checkoutBody: Record<string, unknown> | undefined;
    await page.route("**/api/v1/wallet/charge", async (route) => {
      if (route.request().method() !== "POST")
        return route.fulfill({ json: { items: [], has_next: false } });
      checkoutBody = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        json: {
          id: intentUuid,
          execution_uuid: executionUuid,
          status: "PENDING",
          financial_status: "PENDING",
          fulfillment_status: "NOT_READY",
          currency: "IRR",
          amount: "22100",
          requires_review: false,
          payment_url: "https://pay.example/checkout",
        },
        status: 201,
      });
    });

    await page.goto("/");
    await expect(page.getByText("۱", { exact: true })).toBeVisible();
    await expect(
      page
        .getByRole("group", { name: "موجودی حساب" })
        .getByText("توکن", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "شارژ کیف پول" }).click();
    await page.getByRole("textbox", { name: "توکن" }).fill("10.0001");
    await page
      .getByRole("button", { name: "ادامه و تأیید مبلغ", exact: true })
      .click();
    expect(checkoutBody).toBeUndefined();
    await page.getByRole("textbox", { name: "توکن" }).fill("10.001");
    await page
      .getByRole("button", { name: "ادامه و تأیید مبلغ", exact: true })
      .click();
    expect(checkoutBody).toBeUndefined();
    await page.getByRole("textbox", { name: "توکن" }).fill("10");
    await page
      .getByRole("button", { name: "ادامه و تأیید مبلغ", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "تأیید مبلغ پرداخت" }),
    ).toBeVisible();
    const confirmation = page.getByRole("dialog").filter({
      has: page.getByRole("heading", { name: "تأیید مبلغ پرداخت" }),
    });
    if (delayedDetails) {
      await page.clock.fastForward(11_000);
      await expect(
        confirmation.getByRole("button", { name: "ادامهٔ پرداخت" }),
      ).toHaveCount(0);
      await expect(page).not.toHaveURL("https://pay.example/checkout");
      releaseDetails();
    }
    await expect(
      confirmation.getByText("مبلغ پایه", { exact: true }),
    ).toBeVisible();
    await expect(
      confirmation.getByText("مالیات", { exact: true }),
    ).toBeVisible();
    await expect(confirmation).toContainText("۲٬۰۰۹ تومان");
    await expect(confirmation).toContainText("۲۰۱ تومان");
    await expect(confirmation).toContainText("۲٬۲۱۰ تومان");
    expect(checkoutBody).toMatchObject({ amount_usdmicro: 10000 });
    expect(checkoutBody).not.toHaveProperty("target_type");
    expect(checkoutBody).not.toHaveProperty("target_uuid");
    expect(checkoutBody).not.toHaveProperty("intent_uuid");
    await page.route("https://pay.example/checkout", (route) =>
      route.fulfill({ contentType: "text/html", body: "Gateway" }),
    );
    await confirmation.getByRole("button", { name: "ادامهٔ پرداخت" }).click();
    await expect(page).toHaveURL("https://pay.example/checkout");
  });
}

for (const viewport of [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]) {
  test(`subscription checkout stays dismissible at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const planUuid = "c0202000-0000-4000-8000-000000000004";
    // Anything not mocked below must not fail: its error toast covers the bottom nav.
    await page.route("**/api/v1/**", (route) =>
      route.fulfill({ json: { items: [], has_next: false } }),
    );
    await page.route("**/api/v1/ai-registry/models**", (route) =>
      route.fulfill({ json: [] }),
    );
    await mockAuthenticatedSession(page);
    await page.route("**/api/v1/user/me", (route) =>
      route.fulfill({
        json: { uuid: "user-1", name: "Test", email: "test@example.com" },
      }),
    );
    await page.route("**/api/v1/wallet", (route) =>
      route.fulfill({
        json: {
          wallet_uuid: walletUuid,
          balance_usdmicro: 0,
          is_active: true,
        },
      }),
    );
    await page.route("**/api/v1/user/subscription/active**", (route) =>
      route.fulfill({
        json: {
          plan: {
            uuid: "default-plan",
            is_default: true,
            scopes: [],
            allowed_models: [],
          },
        },
      }),
    );
    await page.route("**/api/v1/user/subscription/plans**", (route) =>
      route.fulfill({
        json: {
          items: [
            {
              uuid: planUuid,
              name: "starter",
              display_name: "Starter",
              description: "Plan",
              scopes: [],
              allowed_models: [],
              base_price_usdmicro: 10000,
              discounted_price_usdmicro: 10000,
              base_price_irr: 20000,
              discounted_price_irr: 20000,
              duration_days: 30,
              balance_gift_amount_usdmicro: null,
              meta: { features: [] },
              is_active: true,
              is_recommended: false,
              is_default: false,
              created_at: "2026-09-30T00:00:00Z",
              updated_at: "2026-09-30T00:00:00Z",
            },
            {
              uuid: "c0202000-0000-4000-8000-000000000005",
              name: "unavailable",
              display_name: "Unavailable",
              description: "Plan",
              scopes: [],
              allowed_models: [],
              base_price_usdmicro: 1000,
              discounted_price_usdmicro: 1000,
              base_price_irr: null,
              discounted_price_irr: null,
              duration_days: 30,
              balance_gift_amount_usdmicro: null,
              meta: { features: [] },
              is_active: true,
              is_recommended: false,
              is_default: false,
              created_at: "2026-09-30T00:00:00Z",
              updated_at: "2026-09-30T00:00:00Z",
            },
          ],
          total_count: 2,
        },
      }),
    );
    await page.route("**/api/v1/payment-events", (route) =>
      route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        body: ": connected\n\n",
      }),
    );
    await page.route(
      `**/api/v1/payment-intents/${intentUuid}/details`,
      (route) =>
        route.fulfill({
          json: {
            id: intentUuid,
            currency: "IRR",
            base_amount: "20091",
            tax_amount: "2009",
            total_amount: "22100",
            base_amount_usdmicro: "10000",
            tax_amount_usdmicro: "1000",
            total_amount_usdmicro: "11000",
          },
        }),
    );
    let checkoutBody: Record<string, unknown> | undefined;
    await page.route("**/api/v1/user/subscription/purchase", async (route) => {
      checkoutBody = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        json: {
          id: intentUuid,
          execution_uuid: executionUuid,
          status: "PENDING",
          financial_status: "PENDING",
          fulfillment_status: "NOT_READY",
          currency: "IRR",
          amount: "22100",
          requires_review: false,
          payment_url: "https://pay.example/checkout",
        },
        status: 201,
      });
    });

    await page.route("**/api/v1/wallet/topup-policy", (route) =>
      route.fulfill({
        json: {
          min_amount_usdmicro: 10_000,
          max_amount_usdmicro: 1_000_000_000,
          tiers: [{ from_amount_usdmicro: 0, discount_percent: 0 }],
        },
      }),
    );
    await page.route("**/api/v1/currency-exchange-rate", (route) =>
      route.fulfill({
        json: {
          from_currency: "USD",
          to_currency: "IRR",
          value: "2009000",
          irr_per_usd: 2_009_000,
          date: "2026-12-26T00:00:00Z",
        },
      }),
    );

    const openMenu = async () => {
      if (viewport.width < 1024) {
        await page.getByRole("button", { name: "منو", exact: true }).click();
      }
    };
    const subscribe = page
      .getByRole("region", { name: "اشتراک من" })
      .getByRole("button", { name: "خرید اشتراک" });

    await page.goto("/");
    // A free account can charge its wallet without buying a subscription first.
    await openMenu();
    await page.getByRole("button", { name: "شارژ کیف پول" }).click();
    await expect(page.getByLabel("تعداد توکن")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "اول اشتراکت رو بخر" }),
    ).toHaveCount(0);
    await page
      .getByRole("button", { name: "بستن فرایند افزایش موجودی" })
      .click();
    await expect(page.getByLabel("تعداد توکن")).toBeHidden();

    await openMenu();
    await subscribe.click();
    const pricing = page.getByRole("dialog").filter({
      has: page.getByRole("heading", { name: "پلن‌ها" }),
    });
    await expect(pricing).toBeVisible();
    await pricing.getByRole("button", { name: "بستن", exact: true }).click();
    await expect(pricing).toBeHidden();

    await openMenu();
    await subscribe.click();
    const planCard = (name: string) =>
      page
        .getByRole("article")
        .filter({ has: page.getByRole("heading", { name }) });
    const unavailablePlan = planCard("Unavailable");
    await expect(unavailablePlan.getByText("قیمت در دسترس نیست")).toBeVisible();
    await expect(planCard("Starter")).toContainText("۲٬۰۰۰ تومان");
    await expect(
      unavailablePlan.getByRole("button", { name: "خرید", exact: true }),
    ).toBeDisabled();
    await planCard("Starter")
      .getByRole("button", { name: "خرید", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "تأیید مبلغ پرداخت" }),
    ).toBeVisible();
    const confirmation = page.getByRole("dialog").filter({
      has: page.getByRole("heading", { name: "تأیید مبلغ پرداخت" }),
    });
    await expect(
      confirmation.getByText("مبلغ پایه", { exact: true }),
    ).toBeVisible();
    await expect(
      confirmation.getByText("مالیات", { exact: true }),
    ).toBeVisible();
    await expect(confirmation).toContainText("۲٬۰۰۹٫۱ تومان");
    await expect(confirmation).toContainText("۲۰۰٫۹ تومان");
    await expect(confirmation).toContainText("۲٬۲۱۰ تومان");
    expect(checkoutBody).toMatchObject({ plan_uuid: planUuid });
    expect(checkoutBody).not.toHaveProperty("target_type");
    expect(checkoutBody).not.toHaveProperty("amount_usdmicro");
    expect(checkoutBody).not.toHaveProperty("intent_uuid");
    await page.route("https://pay.example/checkout", (route) =>
      route.fulfill({ contentType: "text/html", body: "Gateway" }),
    );
    await confirmation.getByRole("button", { name: "ادامهٔ پرداخت" }).click();
    await expect(page).toHaveURL("https://pay.example/checkout");
  });
}
