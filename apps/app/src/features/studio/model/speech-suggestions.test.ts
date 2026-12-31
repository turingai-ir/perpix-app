import { describe, expect, it } from "vite-plus/test";

import {
  isHesitation,
  soundsWithoutWords,
  suggestCuts,
} from "./speech-suggestions";
import type { TextItem } from "./word-cuts";

/** Words 0.3 s long, 0.05 s apart; `|` is a stop of 0.8 s and `~` one of 0.3 s. */
const items = (text: string): TextItem[] => {
  const out: TextItem[] = [];
  let at = 0;
  for (const token of text.split(" ")) {
    if (token === "|") at += 0.75;
    else if (token === "~") at += 0.25;
    else {
      out.push({ text: token, start: at, end: at + 0.3 });
      at += 0.35;
    }
  }
  return out;
};
const found = (text: string) => {
  const list = items(text);
  return suggestCuts(list).map(
    ({ kind, indices }) =>
      `${kind}:${indices.map((i) => list[i]!.text).join(" ")}`,
  );
};

describe("hesitation sounds", () => {
  it.each([
    "اِ",
    "اِم",
    "امم",
    "اممم،",
    "آآ",
    "آم",
    "ممم",
    "اوم",
    "اا",
    "uh",
    "um",
  ])("knows %s", (word) => expect(isHesitation(word)).toBe(true));
  it.each(["ام", "ا", "ما", "اما", "من", "او", "آن", "مامان"])(
    "leaves %s, which may be a word",
    (word) => expect(isHesitation(word)).toBe(false),
  );
});

describe("suggestCuts", () => {
  it("marks a word and a phrase said twice, the earlier one", () => {
    expect(found("من من می‌رم")).toEqual(["repeat:من"]);
    expect(found("این کار این کار خوبه")).toEqual(["repeat:این کار"]);
  });

  it("leaves words that are doubled on purpose", () => {
    expect(found("خیلی خیلی خوبه")).toEqual([]);
    expect(found("کم کم می‌رسه")).toEqual([]);
  });

  it("marks the earlier try of a sentence", () => {
    expect(
      found("امروز می‌خوام درباره پوست | امروز می‌خوام درباره مو بگم"),
    ).toEqual(["retake:امروز می‌خوام درباره پوست"]);
  });

  it("offers a filler word only where it stands alone", () => {
    expect(found("خوبه ~ یعنی ~ عالیه")).toEqual(["maybe:یعنی"]);
    expect(found("این یعنی خوبه")).toEqual([]);
    expect(found("خب ~ شروع کنیم")).toEqual(["maybe:خب"]);
  });

  it("offers a broken off word", () => {
    expect(found("می‌خوا ~ می‌خوام بگم")).toEqual(["maybe:می‌خوا"]);
  });

  it("matches retakes across ZWNJ differences", () => {
    expect(
      found("امروز می‌خوام درباره پوست | امروز میخوام درباره مو بگم"),
    ).toEqual(["retake:امروز می‌خوام درباره پوست"]);
  });

  it("matches repeated English and mixed words", () => {
    expect(found("reels reels خوبه")).toEqual(["repeat:reels"]);
  });

  it("keeps deliberate doubled numbers and adverbs", () => {
    expect(found("سه سه نفر")).toEqual([]);
    expect(found("تند تند حرف بزن")).toEqual([]);
  });

  it("leaves filler-like words when they are part of a continuous clause", () => {
    expect(found("یعنی این‌که خوبی")).toEqual([]);
  });
});

describe("soundsWithoutWords", () => {
  it("finds what is heard where no word is written", () => {
    const words = [
      { text: "سلام", start: 0, end: 0.5 },
      { text: "دوستان", start: 1.6, end: 2 },
    ];
    const [sound, ...rest] = soundsWithoutWords([[0, 2]], words);
    expect(rest).toEqual([]);
    expect(sound!.start).toBeCloseTo(0.6);
    expect(sound!.end).toBeCloseTo(1.5);
  });
});
