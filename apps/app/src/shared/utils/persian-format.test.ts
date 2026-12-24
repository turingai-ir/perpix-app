import { describe, expect, it } from "vite-plus/test";

import { formatCount, formatLength, toPersianDigits } from "./persian-format";

describe("Persian numbers", () => {
  it("writes counts and digits in Persian", () => {
    expect(formatCount(1200)).toBe("۱٬۲۰۰");
    expect(toPersianDigits("4K 10")).toBe("۴K ۱۰");
  });

  it("writes a length to the second it has reached", () => {
    expect(formatLength(72.9)).toBe("۱:۱۲");
    expect(formatLength(600)).toBe("۱۰:۰۰");
    expect(formatLength(-1)).toBe("۰:۰۰");
  });
});
