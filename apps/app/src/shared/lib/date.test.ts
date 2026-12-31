import { describe, expect, it } from "vite-plus/test";

import { daysFromToday, formatDay } from "./date";

const NOW = new Date(2026, 11, 24, 9, 0);

describe("days from today", () => {
  it("counts calendar days, not 24 hours", () => {
    expect(daysFromToday(new Date(2026, 11, 24, 0, 5), NOW)).toBe(0);
    expect(daysFromToday(new Date(2026, 11, 23, 23, 55), NOW)).toBe(-1);
    expect(daysFromToday(new Date(2026, 11, 27, 1, 0), NOW)).toBe(3);
  });

  it("is said in words, with Persian digits", () => {
    expect(formatDay(new Date(2026, 11, 24, 0, 5), NOW)).toBe("امروز");
    expect(formatDay(new Date(2026, 11, 23, 23, 55), NOW)).toBe("دیروز");
    expect(formatDay(new Date(2026, 11, 20), NOW)).toBe("۴ روز پیش");
  });
});
