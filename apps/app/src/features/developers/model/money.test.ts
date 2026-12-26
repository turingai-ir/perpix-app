import { describe, expect, it } from "vite-plus/test";
import { inputToLimit, limitToInput, usdText } from "./money";

describe("money of the developers section", () => {
  it("reads USD limits in either digits (with decimals) and stores micro-dollars", () => {
    expect(inputToLimit("1")).toBe(1_000_000);
    expect(inputToLimit("1.5")).toBe(1_500_000);
    expect(inputToLimit("۱٫۲۵")).toBe(1_250_000);
    expect(inputToLimit("$1,000.50")).toBe(1_000_500_000);
    expect(limitToInput(1_000_000)).toBe("1");
    expect(limitToInput(1_000_001)).toBe("1.000001");
    expect(limitToInput(500_000)).toBe("0.5");
    expect(limitToInput(null)).toBe("");
  });

  it("treats empty as no limit and rejects unusable amounts", () => {
    expect(inputToLimit(" ")).toBeUndefined();
    for (const text of ["0", "-3", "1.1234567", "abc"]) {
      expect(inputToLimit(text)).toBeNull();
    }
  });

  it("formats micro-dollars as USD while keeping sub-cent precision", () => {
    expect(usdText(0)).toBe("$0");
    expect(usdText(500)).toBe("$0.0005");
    expect(usdText(100_000)).toBe("$0.10");
    expect(usdText(1_500_000)).toBe("$1.50");
    expect(usdText(75_000)).toBe("$0.075");
  });
});
