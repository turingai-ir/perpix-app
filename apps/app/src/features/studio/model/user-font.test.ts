import { describe, expect, it } from "vite-plus/test";

import {
  MAX_FONT_BYTES,
  fontNameOf,
  fontProblem,
  isUserFont,
  userFontFamily,
} from "./user-font";

describe("user fonts", () => {
  it("names the family by the file's hash, so the same file is the same family", () => {
    const family = userFontFamily("3fa9c1d27b4e9999");
    expect(family).toBe("uf-3fa9c1d27b4e");
    expect(isUserFont(family)).toBe(true);
    expect(isUserFont("Dastkhat")).toBe(false);
    expect(isUserFont("uf-xyz")).toBe(false);
  });

  it("is a family a template accepts (letters, digits, space, underscore, hyphen)", () => {
    expect(
      /^[\p{L}\p{N} _-]{1,64}$/u.test(userFontFamily("0123456789abcdef")),
    ).toBe(true);
  });

  it("shows a file's name without its extension, short", () => {
    expect(fontNameOf("Vazirmatn_Bold.woff2")).toBe("Vazirmatn Bold");
    expect(fontNameOf(".ttf")).toBe("Font");
    expect(fontNameOf("a".repeat(50) + ".ttf", 10)).toBe("aaaaaaaaa…");
  });

  it("takes font files up to a size, and nothing else", () => {
    expect(fontProblem({ name: "a.TTF", size: 1000 })).toBeNull();
    expect(fontProblem({ name: "a.woff2", size: 1000 })).toBeNull();
    expect(fontProblem({ name: "a.pdf", size: 1000 })).toBe("type");
    expect(fontProblem({ name: "a.ttf", size: 0 })).toBe("type");
    expect(fontProblem({ name: "a.ttf", size: MAX_FONT_BYTES + 1 })).toBe(
      "size",
    );
  });
});
