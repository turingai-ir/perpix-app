import { describe, expect, it } from "vite-plus/test";
import { spendByDay } from "./usage";

describe("spend by day", () => {
  it("fills quiet days and follows the Tehran calendar", () => {
    const day = (date: string, charged_usdmicro: number) => ({
      date,
      charged_usdmicro,
      requests: 1,
      settled: 1,
      released: 0,
    });
    // 20:45 UTC is already the next day in Tehran.
    const now = Date.parse("2026-12-22T20:45:00Z");
    expect(
      spendByDay([day("2026-12-21", 5), day("2026-12-23", 7)], 3, now),
    ).toEqual([
      { date: "2026-12-21", usdmicro: 5 },
      { date: "2026-12-22", usdmicro: 0 },
      { date: "2026-12-23", usdmicro: 7 },
    ]);
  });
});
