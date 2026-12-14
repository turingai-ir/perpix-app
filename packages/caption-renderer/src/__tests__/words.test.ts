import { describe, expect, it } from "vite-plus/test";
import { buildPages, pageAt, type CaptionWord } from "../words";

const w = (startMs: number, endMs: number): CaptionWord => ({
  text: "w",
  startMs,
  endMs,
});

describe("buildPages", () => {
  it("splits at a long pause, and not at a short one", () => {
    const words = [w(0, 100), w(150, 250), w(300, 400), w(2000, 2100)];
    expect(buildPages(words, 700).map((p) => p.words.length)).toEqual([3, 1]);
    expect(buildPages(words, 5000).map((p) => p.words.length)).toEqual([4]);
  });

  const spoken = (texts: string[]) =>
    texts.map((text, index) => ({
      text,
      startMs: index * 200,
      endMs: index * 200 + 150,
    }));
  const sizes = (texts: string[]) =>
    buildPages(spoken(texts), 700, "sentence").map((p) =>
      p.words.map((x) => x.text).join(" "),
    );

  it("never puts the end of one sentence and the start of the next on a page", () => {
    expect(sizes(["یک", "دو.", "سه", "چهار؟", "پنج"])).toEqual([
      "یک دو.",
      "سه چهار؟",
      "پنج",
    ]);
  });

  const run = (count: number, mark?: { at: number; text: string }) =>
    Array.from({ length: count }, (_, i) =>
      mark && i === mark.at ? mark.text : `w${i}`,
    );

  it("cuts a long sentence into pages of even size", () => {
    expect(sizes(run(12)).map((page) => page.split(" ").length)).toEqual([
      6, 6,
    ]);
    expect(sizes(run(21)).map((page) => page.split(" ").length)).toEqual([
      7, 7, 7,
    ]);
  });

  it("prefers to cut a long sentence at a comma", () => {
    expect(sizes(run(12, { at: 4, text: "w4،" }))).toEqual([
      "w0 w1 w2 w3 w4،",
      "w5 w6 w7 w8 w9 w10 w11",
    ]);
  });

  it("does not end a sentence at a semicolon, only prefers to cut there", () => {
    expect(sizes(["a", "b؛", "c", "d."])).toEqual(["a b؛ c d."]);
    expect(sizes(run(12, { at: 6, text: "w6؛" }))[0]).toBe(
      "w0 w1 w2 w3 w4 w5 w6؛",
    );
  });

  it("holds a page briefly but never into the next one", () => {
    const pages = buildPages([w(0, 100), w(200, 300)], 700, "word");
    expect(pages[0]?.endMs).toBe(200);
    expect(pages[1]?.endMs).toBe(550);
  });

  it("handles no words", () => {
    expect(buildPages([])).toEqual([]);
  });
});

describe("buildPages by paging style", () => {
  const spoken = (texts: string[], gap = 0) =>
    texts.map((text, index) => ({
      text,
      startMs: index * (150 + gap),
      endMs: index * (150 + gap) + 150,
    }));
  const lines = (texts: string[], style: "word" | "sentence" | "auto") =>
    buildPages(spoken(texts), 700, style).map((p) =>
      p.words.map((x) => x.text).join(" "),
    );

  it("shows one word at a time, keeping a small word with the next one", () => {
    expect(lines(["من", "به", "خانه", "رفتم."], "word")).toEqual([
      "من",
      "به خانه",
      "رفتم.",
    ]);
  });

  it("shows one sentence per page in the sentence style, even a short one", () => {
    expect(lines(["a", "b.", "c", "d?", "e", "f."], "sentence")).toEqual([
      "a b.",
      "c d?",
      "e f.",
    ]);
  });

  it("cuts a sentence longer than ten words evenly in the sentence style", () => {
    const texts = Array.from({ length: 12 }, (_, i) => `w${i}`);
    expect(lines(texts, "sentence").map((l) => l.split(" ").length)).toEqual([
      6, 6,
    ]);
  });

  it("never ends a page on a small word", () => {
    const texts = [..."abcdefghi"].concat(["and", "j", "k."]);
    const pages = lines(texts, "sentence");
    expect(pages.every((page) => !page.endsWith(" and"))).toBe(true);
  });

  it("puts two sentences on one page in the auto style when they fit in ten words", () => {
    expect(lines(["a", "b", "c.", "d", "e", "f?", "g", "h."], "auto")).toEqual([
      "a b c. d e f? g h.",
    ]);
  });

  it("keeps a lone sentence alone in the auto style", () => {
    expect(lines(["a", "b", "c."], "auto")).toEqual(["a b c."]);
  });

  it("keeps one sentence per page in the auto style when two do not fit", () => {
    const first = ["a", "b", "c", "d", "e", "f."];
    const second = ["g", "h", "i", "j", "k."];
    expect(lines([...first, ...second], "auto")).toEqual([
      first.join(" "),
      second.join(" "),
    ]);
  });

  it("does not join sentences across a long pause in the auto style", () => {
    const words = spoken(["a", "b."]).concat(
      spoken(["c", "d."]).map((x) => ({
        ...x,
        startMs: x.startMs + 3000,
        endMs: x.endMs + 3000,
      })),
    );
    expect(buildPages(words, 700, "auto").map((p) => p.words.length)).toEqual([
      2, 2,
    ]);
  });

  it("cuts a sentence longer than ten words evenly in the auto style", () => {
    const texts = Array.from({ length: 12 }, (_, i) => `w${i}`);
    expect(
      buildPages(spoken(texts), 700, "auto").map((p) => p.words.length),
    ).toEqual([6, 6]);
  });
});

describe("pageAt", () => {
  const pages = buildPages([w(0, 100), w(1000, 1100)], 700, "word");
  it("finds the page on screen, or none in a gap", () => {
    expect(pageAt(pages, 50)?.index).toBe(0);
    expect(pageAt(pages, 1050)?.index).toBe(1);
    expect(pageAt(pages, 600)).toBeNull();
    expect(pageAt(pages, -1)).toBeNull();
    expect(pageAt(pages, 5000)).toBeNull();
  });
});
