import { describe, expect, it } from "vite-plus/test";
import { inputToLimit, limitToInput, tokenText } from "./money";

describe("money of the developers section", () => {
  it("reads wallet tokens in either digits and stores micro-dollars", () => {
    expect(inputToLimit("1000")).toBe(1_000_000);
    expect(inputToLimit("۱٬۰۰۰")).toBe(1_000_000);
    expect(limitToInput(1_000_000)).toBe("1000");
    expect(limitToInput(null)).toBe("");
  });

  it("treats empty as no limit and rejects unusable amounts", () => {
    expect(inputToLimit(" ")).toBeUndefined();
    for (const text of ["0", "-3", "1.5", "abc"]) {
      expect(inputToLimit(text)).toBeNull();
    }
  });

  it("formats wallet tokens without falling back to dollars", () => {
    expect(tokenText(1_500_000)).toBeTruthy();
    expect(tokenText(500)).toContain("<");
    expect(tokenText(0)).toBeTruthy();
  });
});
