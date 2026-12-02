import { describe, expect, it } from "vite-plus/test";

import {
  isRtl,
  textHeight,
  wrapLines,
} from "../src/features/studio-v2/objects/text/text-layout";

/** Every character is 10 wide. */
const measure = (text: string) => text.length * 10;

describe("text layout", () => {
  it("breaks lines at spaces so none is wider than the box", () => {
    expect(wrapLines("aa bb cc dd", 50, measure)).toEqual(["aa bb", "cc dd"]);
  });

  it("keeps a new line and a word wider than the box", () => {
    expect(wrapLines("a\nlongerword b", 30, measure)).toEqual([
      "a",
      "longerword",
      "b",
    ]);
  });

  it("is as tall as its lines, and at least one line", () => {
    expect(textHeight(2, 10)).toBe(30);
    expect(textHeight(0, 10)).toBe(15);
  });

  it("reads the direction from the first letter", () => {
    expect(isRtl("سلام hello")).toBe(true);
    expect(isRtl("hello سلام")).toBe(false);
    expect(isRtl("۱۲۳ سلام")).toBe(true);
    expect(isRtl("123")).toBe(false);
  });
});
