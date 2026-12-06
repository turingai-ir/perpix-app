import { describe, expect, it } from "vite-plus/test";
import { buildPages, pageAt, type CaptionWord } from "../words";

const w = (startMs: number, endMs: number): CaptionWord => ({
  text: "w",
  startMs,
  endMs,
});

describe("buildPages", () => {
  it("groups by count and splits at long pauses", () => {
    const words = [w(0, 100), w(150, 250), w(300, 400), w(2000, 2100)];
    expect(buildPages(words, 2, 700).map((p) => p.words.length)).toEqual([
      2, 1, 1,
    ]);
    expect(buildPages(words, 5, 700).map((p) => p.words.length)).toEqual([
      3, 1,
    ]);
    expect(buildPages(words, 5, 5000).map((p) => p.words.length)).toEqual([4]);
  });

  const spoken = (texts: string[]) =>
    texts.map((text, index) => ({
      text,
      startMs: index * 200,
      endMs: index * 200 + 150,
    }));
  const sizes = (texts: string[], per: number) =>
    buildPages(spoken(texts), per).map((p) =>
      p.words.map((x) => x.text).join(" "),
    );

  it("never puts the end of one sentence and the start of the next on a page", () => {
    expect(sizes(["یک", "دو.", "سه", "چهار؟", "پنج"], 4)).toEqual([
      "یک دو.",
      "سه چهار؟",
      "پنج",
    ]);
  });

  it("cuts a long sentence into pages of even size", () => {
    expect(sizes(["a", "b", "c", "d", "e", "f", "g", "h", "i"], 4)).toEqual([
      "a b c",
      "d e f",
      "g h i",
    ]);
  });

  it("prefers to cut a long sentence at a comma", () => {
    expect(sizes(["a", "b", "c،", "d", "e", "f"], 4)).toEqual([
      "a b c،",
      "d e f",
    ]);
    expect(sizes(["a", "b,", "c", "d", "e", "f"], 4)).toEqual([
      "a b,",
      "c d e f",
    ]);
  });

  it("holds a page briefly but never into the next one", () => {
    const pages = buildPages([w(0, 100), w(200, 300)], 1, 700);
    expect(pages[0]?.endMs).toBe(200);
    expect(pages[1]?.endMs).toBe(550);
  });

  it("handles no words", () => {
    expect(buildPages([], 3)).toEqual([]);
  });
});

describe("pageAt", () => {
  const pages = buildPages([w(0, 100), w(1000, 1100)], 1, 700);
  it("finds the page on screen, or none in a gap", () => {
    expect(pageAt(pages, 50)?.index).toBe(0);
    expect(pageAt(pages, 1050)?.index).toBe(1);
    expect(pageAt(pages, 600)).toBeNull();
    expect(pageAt(pages, -1)).toBeNull();
    expect(pageAt(pages, 5000)).toBeNull();
  });
});
