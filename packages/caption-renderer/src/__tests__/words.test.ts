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

  it("does not end a sentence at a semicolon, only prefers to cut there", () => {
    expect(sizes(["a", "b؛", "c", "d."], 4)).toEqual(["a b؛ c d."]);
    expect(sizes(["a", "b", "c؛", "d", "e", "f"], 4)).toEqual([
      "a b c؛",
      "d e f",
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

describe("buildPages by paging style", () => {
  const spoken = (texts: string[], gap = 0) =>
    texts.map((text, index) => ({
      text,
      startMs: index * (150 + gap),
      endMs: index * (150 + gap) + 150,
    }));
  const lines = (texts: string[], style: "word" | "short" | "long") =>
    buildPages(spoken(texts), 4, 700, style).map((p) =>
      p.words.map((x) => x.text).join(" "),
    );

  it("shows one word at a time, keeping a small word with the next one", () => {
    expect(lines(["من", "به", "خانه", "رفتم."], "word")).toEqual([
      "من",
      "به خانه",
      "رفتم.",
    ]);
  });

  it("shows at most four words in the short style", () => {
    expect(
      lines(["a", "b", "c", "d", "e", "f", "g", "h", "i."], "short"),
    ).toEqual(["a b c", "d e f", "g h i."]);
  });

  it("never ends a page on a small word in the short style", () => {
    expect(lines(["a", "b", "c", "and", "d", "e", "f."], "short")).toEqual([
      "a b c",
      "and d e f.",
    ]);
  });

  it("puts two sentences on one page in the long style when they fit in ten words", () => {
    expect(lines(["a", "b", "c.", "d", "e", "f?", "g", "h."], "long")).toEqual([
      "a b c. d e f? g h.",
    ]);
  });

  it("keeps one sentence per page in the long style when two do not fit", () => {
    const first = ["a", "b", "c", "d", "e", "f."];
    const second = ["g", "h", "i", "j", "k."];
    expect(lines([...first, ...second], "long")).toEqual([
      first.join(" "),
      second.join(" "),
    ]);
  });

  it("does not join sentences across a long pause in the long style", () => {
    const words = spoken(["a", "b."]).concat(
      spoken(["c", "d."]).map((x) => ({
        ...x,
        startMs: x.startMs + 3000,
        endMs: x.endMs + 3000,
      })),
    );
    expect(
      buildPages(words, 4, 700, "long").map((p) => p.words.length),
    ).toEqual([2, 2]);
  });

  it("cuts a sentence longer than ten words evenly in the long style", () => {
    const texts = Array.from({ length: 12 }, (_, i) => `w${i}`);
    expect(
      buildPages(spoken(texts), 4, 700, "long").map((p) => p.words.length),
    ).toEqual([6, 6]);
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
