import { describe, expect, it } from "vite-plus/test";
import { dollarText, inputToLimit, limitToInput } from "./money";

const RATE = 1_100_000; // 1 dollar = 110,000 Toman

describe("money of the developers section", () => {
  it("reads Toman in either digits and stores micro-dollars", () => {
    expect(inputToLimit("110000", RATE)).toBe(1_000_000);
    expect(inputToLimit("۱۱۰٬۰۰۰", RATE)).toBe(1_000_000);
    expect(limitToInput(1_000_000, RATE)).toBe("110000");
  });

  it("treats empty as no limit and rejects unusable amounts", () => {
    expect(inputToLimit(" ", RATE)).toBeUndefined();
    for (const text of ["0", "-3", "1.5", "abc"]) {
      expect(inputToLimit(text, RATE)).toBeNull();
    }
  });

  it("falls back to dollars without a rate", () => {
    expect(limitToInput(1_500_000, undefined)).toBe("1.5");
    expect(inputToLimit("1.5", undefined)).toBe(1_500_000);
    expect(dollarText(1_500_000)).toBe("$1.5");
    expect(dollarText(500)).toBe("< $0.01");
    expect(dollarText(0)).toBe("$0");
  });
});
