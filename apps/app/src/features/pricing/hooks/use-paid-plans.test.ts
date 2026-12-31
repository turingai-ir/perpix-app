import { describe, expect, test, vi } from "vite-plus/test";

import { usePaidPlans } from "./use-paid-plans";

const paid = vi.hoisted(() => new Set<string>());

// The app's edition: it sells subtitle plans only.
vi.mock("#edition", () => ({ edition: { planKinds: ["caption"] } }));
vi.mock("./pricing-queries", () => ({
  useActiveSubscription: (enabled: boolean, kind: string) => ({
    data:
      enabled && paid.has(kind)
        ? { plan: { uuid: kind, name: kind, is_default: false } }
        : enabled
          ? { plan: { uuid: "free", name: "free", is_default: true } }
          : undefined,
    isPending: false,
  }),
  useSubscriptionPlans: () => ({ data: undefined, isPending: false }),
}));

describe("the app's colours", () => {
  test.each([
    [["core"], "core"],
    [["core", "caption"], "dual"],
    [["caption"], "caption"],
  ])("match the website for a user who pays for %o", (kinds, look) => {
    paid.clear();
    for (const kind of kinds) paid.add(kind);

    expect(usePaidPlans().look?.kind).toBe(look);
  });

  test("but only the plans this edition sells are listed", () => {
    paid.clear();
    paid.add("core").add("caption");

    expect(usePaidPlans().plans.map((plan) => plan.kind)).toEqual(["caption"]);
  });
});
