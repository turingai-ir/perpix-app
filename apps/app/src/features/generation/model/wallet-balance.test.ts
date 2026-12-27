import { describe, expect, test } from "vite-plus/test";

import { getReservedCostUsdmicro, getShortfallTokens } from "./wallet-balance";

describe("what a generation needs in the wallet", () => {
  test("the server's reservation wins over the local fallback", () => {
    expect(
      getReservedCostUsdmicro({
        estimated_cost_usdmicro: 400_000,
        reserved_cost_usdmicro: 640_000,
      }),
    ).toBe(640_000);
  });

  test("an older server's estimate is reserved at one and a half times, rounded up", () => {
    expect(getReservedCostUsdmicro({ estimated_cost_usdmicro: 400_000 })).toBe(
      600_000,
    );
    expect(getReservedCostUsdmicro({ estimated_cost_usdmicro: 101 })).toBe(152);
  });
});

describe("tokens missing for a 400-token estimate", () => {
  test.each([
    [500_000, 100],
    [100_000, 500],
    [600_000, 0],
    [-50_000, 650],
    [599_999, 1],
  ])("a balance of %i usdmicro misses %i tokens", (balance, tokens) => {
    expect(getShortfallTokens(600_000, balance)).toBe(tokens);
  });

  test("nothing is claimed before the price or the balance is known", () => {
    expect(getShortfallTokens(null, 0)).toBe(0);
    expect(getShortfallTokens(600_000, undefined)).toBe(0);
  });
});
