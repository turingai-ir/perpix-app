/**
 * What in a Persian talking-head's words is likely not wanted: hesitation sounds, things said twice, an earlier try
 * of a sentence, and sound with no words. Only hesitation sounds are sure enough to be picked for the user.
 */
import type { Span } from "./skips";
import type { TextItem } from "./word-cuts";

export const SUGGESTION_KINDS = [
  "filler",
  "repeat",
  "retake",
  "maybe",
  "sound",
] as const;
export type SuggestionKind = (typeof SUGGESTION_KINDS)[number];

export interface Suggestion {
  kind: SuggestionKind;
  /** The items it would cut, in order. */
  indices: number[];
}

const DIACRITICS = /[\u064B-\u065F\u0670]/g;
const PUNCTUATION = /[^\p{L}\p{M}\p{N}]/gu;

/** A word without punctuation and with one spelling of each letter; its vowel marks are kept. */
const bare = (text: string) =>
  text
    .replaceAll("ي", "ی")
    .replaceAll("ى", "ی")
    .replaceAll("ك", "ک")
    .replace(PUNCTUATION, "")
    .toLowerCase();

/** A word as it is compared: no vowel marks, and no letter drawn out. */
export const normalizeWord = (text: string) =>
  bare(text)
    .replace(DIACRITICS, "")
    .replace(/(.)\1{2,}/gu, "$1");

/** «اِ», «اِم», «امم», «آآ», «ممم», «اوم», and their English likes. A plain «ام» or «ا» is a word or part of one. */
const FILLER =
  /^(ا{2,}|آ{2,}|اِ+|اِ+م+|ا+م{2,}|ا{2,}م+|آ+م+|او+م+|م{2,}|اه+م+|u+h*m+|u+h+|e+r+m+)$/u;
export const isHesitation = (text: string) => FILLER.test(bare(text));

/** Real words that are often only filling time; they are offered, never picked. */
const MAYBE = [
  "یعنی",
  "چیز",
  "خب",
  "مثلا",
  "دیگه",
  "حالا",
  "ببین",
  "راستش",
  "در واقع",
  "به اصطلاح",
].map((phrase) => phrase.split(" "));
/** These are fillers when they open a sentence; the others only when they stand alone. */
const OPENERS = new Set(["خب", "ببین"]);
/** Said twice on purpose. */
const DOUBLED = new Set([
  "خیلی",
  "کم",
  "یواش",
  "آروم",
  "تند",
  "دونه",
  "هی",
  "کلی",
  "تک",
  "یک",
  "دو",
  "سه",
  "چهار",
  "پنج",
  "ده",
  "صد",
  "هزار",
]);
const NUMBER = /^[\d۰-۹٠-٩]+$/;

const PAUSE = 0.25;
const REPEAT_GAP = 1.2;
const UTTERANCE_GAP = 0.6;
const LONGEST_REPEAT = 4;
const ENDS_SENTENCE = /[.!?؟…]["'»)\]]*$/;

const range = (from: number, length: number) =>
  Array.from({ length }, (_, index) => from + index);

const gapBefore = (items: readonly TextItem[], index: number) =>
  index === 0 ? Infinity : items[index]!.start - items[index - 1]!.end;
const startsSentence = (items: readonly TextItem[], index: number) =>
  index === 0 ||
  ENDS_SENTENCE.test(items[index - 1]!.text) ||
  gapBefore(items, index) >= UTTERANCE_GAP;

/** `[from, to)` of each utterance: up to the end of a sentence or a real stop. */
const utterances = (items: readonly TextItem[]): [number, number][] => {
  const out: [number, number][] = [];
  let from = 0;
  for (let index = 1; index <= items.length; index++) {
    if (index < items.length && !startsSentence(items, index)) continue;
    out.push([from, index]);
    from = index;
  }
  return out;
};

const commonLength = (a: readonly string[], b: readonly string[]) => {
  let row = Array.from({ length: b.length + 1 }, () => 0);
  for (const word of a) {
    const next = [0];
    b.forEach((other, index) => {
      next.push(
        word === other
          ? row[index]! + 1
          : Math.max(next[index]!, row[index + 1]!),
      );
    });
    row = next;
  }
  return row[b.length]!;
};

const isRetake = (earlier: readonly string[], later: readonly string[]) => {
  if (earlier.length < 3 || later.length < 3) return false;
  if (earlier.slice(0, 3).every((word, index) => word === later[index])) {
    return true;
  }
  const shorter = Math.min(earlier.length, later.length);
  return commonLength(earlier, later) / shorter >= 0.7;
};

/**
 * Suggestions over `items` (words only, in time order, of one clip, without what is cut already). An item is in one
 * suggestion at most.
 */
export function suggestCuts(items: readonly TextItem[]): Suggestion[] {
  const words = items.map((item) => normalizeWord(item.text));
  const taken = new Set<number>();
  const out: Suggestion[] = [];
  const add = (kind: SuggestionKind, indices: number[]) => {
    if (indices.some((index) => taken.has(index))) return;
    indices.forEach((index) => taken.add(index));
    out.push({ kind, indices });
  };

  items.forEach((item, index) => {
    if (isHesitation(item.text)) add("filler", [index]);
  });

  const parts = utterances(items);
  const said = ([from, to]: [number, number]) =>
    range(from, to - from)
      .filter((index) => !taken.has(index))
      .map((index) => words[index]!);
  parts.forEach((part, at) => {
    const later = parts.slice(at + 1, at + 3);
    if (later.some((other) => isRetake(said(part), said(other)))) {
      add(
        "retake",
        range(part[0], part[1] - part[0]).filter((index) => !taken.has(index)),
      );
    }
  });

  for (let length = LONGEST_REPEAT; length >= 1; length--) {
    for (let at = 0; at + length * 2 <= items.length; at++) {
      const first = words.slice(at, at + length);
      const same = first.every(
        (word, index) => word !== "" && word === words[at + length + index],
      );
      if (!same || gapBefore(items, at + length) > REPEAT_GAP) continue;
      if (first.every((word) => DOUBLED.has(word) || NUMBER.test(word))) {
        continue;
      }
      add("repeat", range(at, length));
    }
  }

  words.forEach((word, index) => {
    const next = words[index + 1];
    // A word broken off and started again: «می‌خوا می‌خوام».
    if (
      next &&
      word.length >= 2 &&
      next !== word &&
      next.startsWith(word) &&
      next.length - word.length <= 2 &&
      gapBefore(items, index + 1) >= PAUSE
    ) {
      add("maybe", [index]);
    }
    for (const phrase of MAYBE) {
      if (!phrase.every((part, place) => words[index + place] === part)) {
        continue;
      }
      const before = gapBefore(items, index) >= PAUSE;
      const after = gapBefore(items, index + phrase.length) >= PAUSE;
      const alone = OPENERS.has(word)
        ? startsSentence(items, index) && (before || after)
        : before && after;
      if (alone) add("maybe", range(index, phrase.length));
    }
  });

  return out.sort((a, b) => a.indices[0]! - b.indices[0]!);
}

/** A sound this long with no word on it is worth showing. */
const SOUND = 0.35;
const NEAR = 0.1;

/** Where someone is heard but no word was written: a dropped «اِ», a laugh, a cough. */
export function soundsWithoutWords(
  speech: readonly Span[],
  words: readonly TextItem[],
): TextItem[] {
  return speech.flatMap(([from, to]) => {
    const sounds: TextItem[] = [];
    let at = from;
    const add = (end: number) => {
      if (end - at >= SOUND) sounds.push({ start: at, end, text: "" });
    };
    for (const word of words) {
      if (word.end + NEAR <= at || word.start - NEAR >= to) continue;
      add(word.start - NEAR);
      at = Math.max(at, word.end + NEAR);
    }
    add(to);
    return sounds;
  });
}
