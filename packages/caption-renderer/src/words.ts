/** A spoken word with its time, in milliseconds from the start of the file. */
export interface CaptionWord {
  text: string;
  startMs: number;
  endMs: number;
  /** Marked as a key word; the same as `role: "key"`. */
  emphasis?: boolean;
  /** The role this word is drawn in, set by hand or by a model; it beats the template's rules. */
  role?: string;
  /** An emoji shown over the word while it is on screen. */
  emoji?: string;
  /** Who says the word (`1`, `2`...), when the speakers were told apart. */
  speaker?: string;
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
const SENTENCE_END = /[.!?؟…؛;]["'»)\]]*$/;
/** A word that ends with one of these is a good place to break a long sentence. */
const SOFT_BREAK = /[,،:]["'»)\]]*$/;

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

/**
 * Groups the words into pages of at most `wordsPerPage`. A page never holds the end of one sentence and the start
 * of the next, and a long pause ends one too; a sentence longer than a page is cut into pages of even size.
 */
export const buildPages = (
  words: readonly CaptionWord[],
  wordsPerPage: number,
  pauseMs: number = DEFAULT_PAUSE_MS,
): CaptionPage[] => {
  const stretches: CaptionWord[][] = [];
  let current: CaptionWord[] = [];
  for (const word of words) {
    const previous = current[current.length - 1];
    // Another speaker starts a page of their own, so a page is never two people's words.
    const otherSpeaker =
      previous?.speaker !== undefined &&
      word.speaker !== undefined &&
      previous.speaker !== word.speaker;
    if (previous && (word.startMs - previous.endMs > pauseMs || otherSpeaker)) {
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
  const pages: CaptionPage[] = stretches
    .flatMap((stretch) => cutEvenly(stretch, wordsPerPage))
    .flatMap((group) => {
      const first = group[0];
      const last = group[group.length - 1];
      return first && last
        ? [{ words: group, startMs: first.startMs, endMs: last.endMs }]
        : [];
    });
  return pages.map((page, index) => {
    const next = pages[index + 1];
    const limit = next ? next.startMs : Infinity;
    return { ...page, endMs: Math.min(page.endMs + HOLD_MS, limit) };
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
