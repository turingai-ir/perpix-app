import { describe, expect, it } from "vite-plus/test";

import {
  formatApiTokenAmount,
  formatTomanFromUsdmicro,
  isDailyAboveMonthly,
} from "./limits";

describe("API key spend limit", () => {
  it("flags daily limits exceeding monthly limits", () => {
    expect(isDailyAboveMonthly(5_000_000, 1_000_000)).toBe(true);
    expect(isDailyAboveMonthly(1_000_000, 1_000_000)).toBe(false);
    expect(isDailyAboveMonthly(undefined, 1_000_000)).toBe(false);
    expect(isDailyAboveMonthly(5_000_000, null)).toBe(false);
  });

  it("shows small non-zero API spend clearly instead of zero", () => {
    expect(formatApiTokenAmount(0)).not.toContain("<");
    expect(formatApiTokenAmount(500)).toContain("<");
    expect(formatApiTokenAmount(null)).toBe("—");
  });

  it("converts micro-dollars to Toman safely when rate is present", () => {
    expect(formatTomanFromUsdmicro(1_000_000, 1_000_000)).toBeTruthy();
    expect(formatTomanFromUsdmicro(1_000_000, undefined)).toBeNull();
    expect(formatTomanFromUsdmicro(null, 1_000_000)).toBeNull();
  });
});
