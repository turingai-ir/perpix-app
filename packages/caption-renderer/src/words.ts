/** A spoken word with its time, in milliseconds from the start of the file. */
export interface CaptionWord {
  text: string;
  startMs: number;
  endMs: number;
  /** Marked as a key word; the same as `role: "key"`. */
  emphasis?: boolean;
  /** The role this word is drawn in, set by hand or by a model; it beats the template's rules. */
  role?: string;
  /** An emoji shown beside the word while it is on screen. */
  emoji?: string;
  /**
   * The emoji suggested when the word was transcribed, with the text it was suggested for. Never drawn; it is only
   * passed back when emojis are asked for, and means nothing once the text has changed.
   */
  hint?: { text: string; emoji: string };
}

/** The words that are on screen together. */
export interface CaptionPage {
  words: CaptionWord[];
  startMs: number;
  endMs: number;
}

/** A pause this long ends a page by default, even if it has room for more words. */
export const DEFAULT_PAUSE_MS = 700;
/** How long a page lingers after its last word, unless the next page comes first. */
const HOLD_MS = 250;

/** A word that ends with one of these closes a sentence. */
const SENTENCE_END = /[.!?؟…]["'»)\]]*$/;
/** A word that ends with one of these is a good place to break a long sentence. */
const SOFT_BREAK = /[,،:؛;]["'»)\]]*$/;

/**
 * Cuts one stretch of speech into pages of at most `wordsPerPage`, of even size (nine words make 3, 3, 3 and not
 * 4, 4, 1), moving a cut to a nearby comma when there is one.
 */
const cutEvenly = (
  words: readonly CaptionWord[],
  wordsPerPage: number,
): CaptionWord[][] => {
  const count = Math.ceil(words.length / Math.max(1, wordsPerPage));
  const cuts = [0];
  for (let index = 1; index < count; index += 1) {
    const ideal = Math.round((index * words.length) / count);
    const floor = (cuts[index - 1] ?? 0) + 1;
    const ceiling = words.length - (count - index);
    let cut = Math.min(Math.max(ideal, floor), ceiling);
    for (const near of [cut, cut - 1, cut + 1]) {
      const before = words[near - 1];
      if (
        before &&
        near >= floor &&
        near <= ceiling &&
        SOFT_BREAK.test(before.text.trim())
      ) {
        cut = near;
        break;
      }
    }
    cuts.push(cut);
  }
  cuts.push(words.length);
  return cuts.slice(1).map((end, index) => words.slice(cuts[index], end));
};

/** How the words are grouped: by a count the user picks, or by one of three styles that decide for themselves. */
export type PagingStyle = "count" | "word" | "short" | "long";

/** The most words a page holds in the short and long styles. */
const STYLE_LIMIT = { short: 4, long: 10 } as const;

/** Small words that read badly alone at the end or start of a page: joiners, prepositions and articles. */
const SMALL_WORDS = new Set([
  "و",
  "که",
  "یا",
  "اما",
  "ولی",
  "تا",
  "از",
  "به",
  "در",
  "با",
  "برای",
  "هم",
  "این",
  "آن",
  "and",
  "or",
  "but",
  "the",
  "a",
  "an",
  "to",
  "of",
  "in",
  "on",
  "at",
  "for",
  "with",
]);
const isSmall = (word: CaptionWord) =>
  SMALL_WORDS.has(
    word.text
      .trim()
      .replace(/[.,،:!?؟…؛;"'»«()]/g, "")
      .toLowerCase(),
  );

/** Joins a small word to the page after it, so a page does not start with one word and wait. */
const gluedToNext = (groups: CaptionWord[][]): CaptionWord[][] => {
  const out: CaptionWord[][] = [];
  let carry: CaptionWord[] = [];
  for (const group of groups) {
    const merged = [...carry, ...group];
    const last = merged[merged.length - 1];
    carry = merged.length === 1 && last && isSmall(last) ? merged : [];
    if (carry.length === 0) out.push(merged);
  }
  if (carry.length > 0) out.push(carry);
  return out;
};

/** Moves a small word from the end of a page to the start of the next one. */
const smallWordsMovedOn = (
  groups: CaptionWord[][],
  limit: number,
): CaptionWord[][] => {
  const out = groups.map((group) => [...group]);
  for (let index = 0; index < out.length - 1; index += 1) {
    const group = out[index];
    const last = group?.[group.length - 1];
    const next = out[index + 1];
    if (
      group &&
      next &&
      last &&
      group.length > 1 &&
      next.length < limit &&
      isSmall(last)
    ) {
      group.pop();
      next.unshift(last);
    }
  }
  return out;
};

/** Joins neighbouring stretches while they fit in `limit` words and no pause lies between them. */
const stretchesJoined = (
  stretches: CaptionWord[][],
  limit: number,
  pauseMs: number,
): CaptionWord[][] => {
  const out: CaptionWord[][] = [];
  for (const stretch of stretches) {
    const previous = out[out.length - 1];
    const lastWord = previous?.[previous.length - 1];
    const firstWord = stretch[0];
    if (
      previous &&
      lastWord &&
      firstWord &&
      previous.length + stretch.length <= limit &&
      firstWord.startMs - lastWord.endMs <= pauseMs
    ) {
      previous.push(...stretch);
    } else {
      out.push([...stretch]);
    }
  }
  return out;
};

/**
 * Groups the words into pages. A page never holds the end of one sentence and the start of the next (except in the
 * long style, which joins short sentences), and a long pause ends one too; a sentence longer than a page is cut into
 * pages of even size. With `count` a page holds at most `wordsPerPage`; the other styles pick for themselves:
 * `word` shows one word, `short` up to four, `long` up to ten.
 */
export const buildPages = (
  words: readonly CaptionWord[],
  wordsPerPage: number,
  pauseMs: number = DEFAULT_PAUSE_MS,
  style: PagingStyle = "count",
): CaptionPage[] => {
  const stretches: CaptionWord[][] = [];
  let current: CaptionWord[] = [];
  for (const word of words) {
    const previous = current[current.length - 1];
    if (previous && word.startMs - previous.endMs > pauseMs) {
      stretches.push(current);
      current = [];
    }
    current.push(word);
    if (SENTENCE_END.test(word.text.trim())) {
      stretches.push(current);
      current = [];
    }
  }
  if (current.length > 0) stretches.push(current);
  const limit =
    style === "count"
      ? wordsPerPage
      : style === "word"
        ? 1
        : STYLE_LIMIT[style];
  const joined =
    style === "long" ? stretchesJoined(stretches, limit, pauseMs) : stretches;
  const pages: CaptionPage[] = joined
    .flatMap((stretch) => {
      const groups = cutEvenly(stretch, limit);
      if (style === "word") return gluedToNext(groups);
      if (style === "count") return groups;
      return smallWordsMovedOn(groups, limit);
    })
    .flatMap((group) => {
      const first = group[0];
      const last = group[group.length - 1];
      return first && last
        ? [{ words: group, startMs: first.startMs, endMs: last.endMs }]
        : [];
    });
  return pages.map((page, index) => {
    const next = pages[index + 1];
    const limitMs = next ? next.startMs : Infinity;
    return { ...page, endMs: Math.min(page.endMs + HOLD_MS, limitMs) };
  });
};

/** The page on screen at a moment, if any. Pages are in time order. */
export const pageAt = (
  pages: readonly CaptionPage[],
  timeMs: number,
): { page: CaptionPage; index: number } | null => {
  let low = 0;
  let high = pages.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const page = pages[mid];
    if (!page) return null;
    if (timeMs < page.startMs) high = mid - 1;
    else if (timeMs >= page.endMs) low = mid + 1;
    else return { page, index: mid };
  }
  return null;
};

const RTL = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
export const isRtl = (text: string) => RTL.test(text);
