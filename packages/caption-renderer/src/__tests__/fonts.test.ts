import { describe, expect, it } from "vite-plus/test";
import { DEFAULT_TEMPLATE, captionFamilies, normalizeTemplate } from "../index";

describe("captionFamilies", () => {
  it("lists the base family and each role's own, once", () => {
    const template = normalizeTemplate({
      ...DEFAULT_TEMPLATE,
      roles: {
        a: { family: "Inter" },
        b: { family: "Inter" },
        c: { color: "#fff" },
      },
    });
    expect(captionFamilies(template)).toEqual([
      DEFAULT_TEMPLATE.base.font.family,
      "Inter",
    ]);
  });
});
