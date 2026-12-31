import { describe, expect, it } from "vite-plus/test";

import { parsePrice, percentOff } from "./price";

describe("parsePrice", () => {
  it.each([
    ["۱۲۰۰۰۰", 120_000],
    ["۱۲۰٬۰۰۰", 120_000],
    ["١٢٠،٠٠٠", 120_000],
    ["120,000", 120_000],
    ["120.000", 120_000],
    [" ۱۲۰ ۰۰۰ ", 120_000],
    ["\u200f۵۰۰", 500],
  ])("reads %s", (typed, price) => {
    expect(parsePrice(typed)).toBe(price);
  });

  it.each(["", "0", "-5", "12.5", "abc", "۱۲ تومن", "99999999999999999"])(
    "refuses %s",
    (typed) => {
      expect(parsePrice(typed)).toBeNaN();
    },
  );

  it("writes what it reads back", () => {
    expect(parsePrice((1_234_567).toLocaleString("fa-IR"))).toBe(1_234_567);
  });
});

describe("percentOff", () => {
  it("rounds down and hides what is under one percent", () => {
    expect(percentOff(150_000, 120_000)).toBe(20);
    expect(percentOff(300, 200)).toBe(33);
    expect(percentOff(1000, 999)).toBeNull();
    expect(percentOff(100, 100)).toBeNull();
    expect(percentOff(100, 200)).toBeNull();
  });
});
