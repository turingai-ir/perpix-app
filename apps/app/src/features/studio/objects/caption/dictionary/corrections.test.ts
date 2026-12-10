import { describe, expect, it } from "vite-plus/test";

import { wordCorrections } from "./corrections";

describe("word corrections", () => {
  it("is empty when nothing changed", () => {
    expect(wordCorrections(["سلام", "دنیا"], ["سلام", "دنیا"])).toEqual([]);
  });

  it("finds a word that was replaced", () => {
    expect(
      wordCorrections(["از", "کلاد", "بپرس"], ["از", "Claude", "بپرس"]),
    ).toEqual([{ heard: "کلاد", preferred: "Claude" }]);
  });

  it("joins the words of a term that was typed as one", () => {
    expect(
      wordCorrections(
        ["وارد", "پر", "پیکس", "بشید"],
        ["وارد", "PerPix", "بشید"],
      ),
    ).toEqual([{ heard: "پر پیکس", preferred: "PerPix" }]);
  });

  it("finds several corrections in one text", () => {
    const before = ["کلاد", "و", "جی", "پی", "تی"];
    const after = ["Claude", "و", "GPT"];

    expect(wordCorrections(before, after)).toEqual([
      { heard: "کلاد", preferred: "Claude" },
      { heard: "جی پی تی", preferred: "GPT" },
    ]);
  });

  it("ignores words that were only added or only removed", () => {
    expect(wordCorrections(["الف", "ب"], ["الف", "ب", "ج"])).toEqual([]);
    expect(wordCorrections(["الف", "ب", "ج"], ["الف", "ج"])).toEqual([]);
  });
});
