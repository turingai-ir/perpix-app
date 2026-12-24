import { describe, expect, it } from "vite-plus/test";

import { daysToEnd } from "./design-lifetime";

const NOW = new Date(2026, 11, 24, 9, 0);
const at = (day: number) => new Date(2026, 11, day, 12).toISOString();

describe("the end of a design", () => {
  it("is told only when it is near", () => {
    expect(daysToEnd(at(30), NOW)).toBeNull();
    expect(daysToEnd(at(29), NOW)).toBe(5);
    expect(daysToEnd(at(24), NOW)).toBe(0);
  });

  it("is not told when it is not known", () => {
    expect(daysToEnd(undefined, NOW)).toBeNull();
  });
});
