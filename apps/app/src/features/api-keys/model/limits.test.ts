import { describe, expect, it } from "vite-plus/test";

import { parseLimit } from "./limits";

describe("API key spend limit", () => {
  it("turns wallet tokens into micro-dollars, in either digits", () => {
    expect(parseLimit("500")).toBe(500_000);
    expect(parseLimit("۱۲٬۰۰۰")).toBe(12_000_000);
    expect(parseLimit("1,000")).toBe(1_000_000);
  });

  it("treats an empty field as no limit", () => {
    expect(parseLimit("  ")).toBeUndefined();
  });

  it("rejects zero, fractions and words", () => {
    expect(parseLimit("0")).toBeNull();
    expect(parseLimit("1.5")).toBeNull();
    expect(parseLimit("abc")).toBeNull();
    expect(parseLimit("-3")).toBeNull();
  });
});
