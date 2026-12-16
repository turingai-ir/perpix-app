import { describe, expect, it } from "vite-plus/test";
import type {
  SchemaSubscriptionPlanResponse,
  SchemaUserSubscriptionResponse,
} from "@/shared/api";
import { resolvePlanTiers } from "./plan-tiers";

const plan = (
  uuid: string,
  discounted: number,
  isActive = true,
): SchemaSubscriptionPlanResponse =>
  ({
    uuid,
    is_active: isActive,
    is_default: false,
    duration_days: 30,
    discounted_price_usdmicro: discounted,
  }) as unknown as SchemaSubscriptionPlanResponse;

const subscriptionOn = (
  current: SchemaSubscriptionPlanResponse,
): SchemaUserSubscriptionResponse =>
  ({
    plan: current,
    is_default_plan: false,
    expires_at: new Date(Date.now() + 200 * 86_400_000).toISOString(),
  }) as unknown as SchemaUserSubscriptionResponse;

describe("resolvePlanTiers renewal", () => {
  it("lets a paid active subtitle plan be renewed at any time", () => {
    const paid = plan("paid", 5);
    const tiers = resolvePlanTiers(
      [paid],
      subscriptionOn(paid),
      Date.now(),
      "caption",
    );
    expect(tiers.canRenew).toBe(true);
  });

  it("never offers renewing a free subtitle plan", () => {
    const free = plan("free", 0, false);
    const tiers = resolvePlanTiers(
      [plan("paid", 5)],
      subscriptionOn(free),
      Date.now(),
      "caption",
    );
    expect(tiers.canRenew).toBe(false);
  });

  it("does not offer renewing a withdrawn plan", () => {
    const withdrawn = plan("old", 5, false);
    const tiers = resolvePlanTiers(
      [],
      subscriptionOn(withdrawn),
      Date.now(),
      "caption",
    );
    expect(tiers.canRenew).toBe(false);
  });
});
