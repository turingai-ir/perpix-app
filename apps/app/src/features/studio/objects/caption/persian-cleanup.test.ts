import { describe, expect, it } from "vite-plus/test";

import { cleanCaptionWords, cleanPersianText } from "./persian-cleanup";

describe("cleanPersianText", () => {
  it("converts Arabic yeh and kaf to Persian forms", () => {
    expect(cleanPersianText("علي كتاب")).toBe("علی کتاب");
  });

  it("removes spaces before punctuation and after opening guillemet", () => {
    expect(cleanPersianText("سلام ، خوبي ؟ « تست »")).toBe(
      "سلام، خوبی؟ «تست»",
    );
  });

  it("joins detached Persian prefixes and plural suffixes with ZWNJ", () => {
    expect(cleanPersianText("می خوام کتاب ها و بچه های کلاس")).toBe(
      "می\u200cخوام کتاب\u200cها و بچه\u200cهای کلاس",
    );
    expect(cleanPersianText("نمی دونم")).toBe("نمی\u200cدونم");
  });
});

describe("cleanCaptionWords", () => {
  it("returns unchanged words and counts only modified entries", () => {
    const words = [
      { text: "علي", startMs: 0, endMs: 300 },
      { text: "سلام", startMs: 300, endMs: 600 },
      { text: "كتاب،", startMs: 600, endMs: 900 },
    ];
    const result = cleanCaptionWords(words);
    expect(result.changed).toBe(2);
    expect(result.words.map((w) => w.text)).toEqual(["علی", "سلام", "کتاب،"]);
    expect(result.words[1]).toBe(words[1]);
  });
});
