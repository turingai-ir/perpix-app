import { describe, expect, it } from "vite-plus/test";

import type { CaptionWord } from "@perpix/caption-renderer";

import { retimeSlice } from "./caption-retime";

const MIN = 50;
const word = (
  text: string,
  startMs: number,
  endMs: number,
  extra: Partial<CaptionWord> = {},
): CaptionWord => ({ text, startMs, endMs, ...extra });

const retime = (
  old: readonly CaptionWord[],
  text: string,
  bounds = { before: 0, after: Number.POSITIVE_INFINITY },
) => retimeSlice(old, text.split(" "), bounds, MIN);

const page = [
  word("وارد", 0, 400),
  word("پر", 500, 700),
  word("پیکس", 700, 1000),
  word("بشید", 1100, 1500),
];

describe("retiming words after a text edit", () => {
  it("keeps the time of every word that was not touched", () => {
    const next = retime(page, "وارد PerPix بشید");

    expect(next[0]).toEqual(page[0]);
    expect(next[2]).toEqual(page[3]);
  });

  it("gives a term typed as one word the time of the words it replaces", () => {
    const next = retime(page, "وارد PerPix بشید");

    expect(next[1]).toEqual(word("PerPix", 500, 1000));
  });

  it("splits the time of one word typed as several by their length", () => {
    const [first, second] = retime([word("نوتبوک", 0, 900)], "ab cdefgh");

    expect(first).toMatchObject({ text: "ab", startMs: 0 });
    expect(second).toMatchObject({ text: "cdefgh", endMs: 900 });
    expect(first!.endMs).toBe(second!.startMs);
    expect(first!.endMs - first!.startMs).toBeLessThan(
      second!.endMs - second!.startMs,
    );
  });

  it("keeps a key word's marks on the words that replace it, and the emoji on the first", () => {
    const next = retime(
      [word("کلاد", 0, 800, { emphasis: true, role: "key", emoji: "🔥" })],
      "کلود AI",
    );

    expect(next.map((w) => [w.emphasis, w.role, w.emoji])).toEqual([
      [true, "key", "🔥"],
      [true, "key", undefined],
    ]);
  });

  it("keeps the marks of the words that were not touched", () => {
    const marked = [
      word("الف", 0, 300, { emphasis: true }),
      word("ب", 400, 700),
    ];

    expect(retime(marked, "الف جدید")[0]).toEqual(marked[0]);
  });

  it("drops a deleted word and leaves the others where they were", () => {
    const next = retime(page, "وارد بشید");

    expect(next).toEqual([page[0], page[3]]);
  });

  it("places an inserted word in the pause that was there", () => {
    const next = retime(page, "وارد جدید پر پیکس بشید");

    expect(next.map((w) => w.text)).toEqual([
      "وارد",
      "جدید",
      "پر",
      "پیکس",
      "بشید",
    ]);
    expect(next[1]!.startMs).toBeGreaterThanOrEqual(400);
    expect(next[1]!.endMs).toBeLessThanOrEqual(500);
    expect(next[2]).toEqual(page[1]);
  });

  it("makes room for an inserted word when there is no pause, without moving anything outside", () => {
    const tight = [word("الف", 0, 500), word("ب", 500, 1000)];

    const next = retime(tight, "الف جدید ب", { before: 0, after: 1000 });

    expect(next.map((w) => w.text)).toEqual(["الف", "جدید", "ب"]);
    expect(next[0]!.startMs).toBe(0);
    expect(next[2]!.endMs).toBe(1000);
  });

  it("falls back to sharing the whole span when there is no room at all", () => {
    const tiny = [word("الف", 0, 60), word("ب", 60, 120)];

    const next = retime(tiny, "الف یک دو سه ب", { before: 0, after: 120 });

    expect(next.map((w) => w.text)).toEqual(["الف", "یک", "دو", "سه", "ب"]);
    expect(next[0]!.startMs).toBe(0);
    expect(next.at(-1)!.endMs).toBe(120);
  });

  it("keeps every word in order, none shorter than the minimum where there is room, none outside the bounds", () => {
    let seed = 7;
    const random = (n: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed % n;
    };
    const vocabulary = ["الف", "ب", "پ", "تت", "ثثث", "جججج", "PerPix", "AI"];
    for (let round = 0; round < 400; round++) {
      const count = 1 + random(6);
      let cursor = 1000;
      const old: CaptionWord[] = Array.from({ length: count }, () => {
        cursor += random(300);
        const startMs = cursor;
        cursor += MIN + random(500);
        return word(vocabulary[random(vocabulary.length)]!, startMs, cursor);
      });
      const edited = Array.from({ length: 1 + random(7) }, () =>
        random(3) === 0
          ? vocabulary[random(vocabulary.length)]!
          : (old[random(count)]?.text ?? "ب"),
      );
      const bounds = { before: 1000, after: cursor + random(2) * 5000 };

      const next = retimeSlice(old, edited, bounds, MIN);

      expect(next.map((w) => w.text)).toEqual(edited);
      // A word is at least `MIN` long wherever the bounds leave room for that; otherwise they share what there is.
      const shortest = Math.min(
        MIN,
        Math.floor((bounds.after - bounds.before) / edited.length),
      );
      for (const [index, item] of next.entries()) {
        expect(item.endMs - item.startMs).toBeGreaterThanOrEqual(shortest);
        expect(item.startMs).toBeGreaterThanOrEqual(bounds.before);
        expect(item.endMs).toBeLessThanOrEqual(bounds.after);
        if (index > 0) {
          expect(item.startMs).toBeGreaterThanOrEqual(next[index - 1]!.endMs);
        }
      }
    }
  });
});
