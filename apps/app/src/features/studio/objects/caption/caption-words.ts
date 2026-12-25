import {
  buildPages,
  NORMAL_ROLE,
  type CaptionTemplate,
  type CaptionWord,
  type PagingStyle,
} from "@perpix/caption-renderer";

import { clipTimeOf, type SkippingClip } from "../../model/skips";
import { audibleWords } from "./audible-words";
import { retimeSlice } from "./caption-retime";

/** The shortest a word may be shown, so a word cannot be shrunk away by nudging. */
export const MIN_WORD_MS = 50;

/** How far a nudge moves a word's start or end, in milliseconds. */
export const WORD_STEP_MS = 100;

const replaceAt = (
  words: readonly CaptionWord[],
  index: number,
  word: CaptionWord,
): CaptionWord[] => words.map((current, i) => (i === index ? word : current));

export const setWordText = (
  words: readonly CaptionWord[],
  index: number,
  text: string,
): CaptionWord[] => {
  const word = words[index];
  return word ? replaceAt(words, index, { ...word, text }) : [...words];
};

/**
 * Marks a word as a key word, drawn in the template's key style, or says it is not one. Turning it off is a choice
 * of the user, so the template's own rules (such as "the longest word") do not bring it back.
 */
export const setWordEmphasis = (
  words: readonly CaptionWord[],
  index: number,
  emphasis: boolean,
): CaptionWord[] => {
  const word = words[index];
  if (!word) return [...words];
  const { emphasis: _was, role: _role, ...rest } = word;
  return replaceAt(
    words,
    index,
    emphasis ? { ...rest, emphasis: true } : { ...rest, role: NORMAL_ROLE },
  );
};

/** Puts an emoji beside a word, or takes it off; an empty one says "none", also under the highlight. */
export const setWordEmoji = (
  words: readonly CaptionWord[],
  index: number,
  emoji: string | undefined,
): CaptionWord[] => {
  const word = words[index];
  if (!word) return [...words];
  const { emoji: _was, ...rest } = word;
  return replaceAt(
    words,
    index,
    emoji === undefined ? rest : { ...rest, emoji },
  );
};

/** The template, drawing emojis if a word has one: a preset may hide them, and then a chosen one shows nothing. */
export const withEmojiShown = (
  template: CaptionTemplate,
  words: readonly CaptionWord[],
): CaptionTemplate =>
  template.emoji.enabled || !words.some((word) => word.emoji)
    ? template
    : { ...template, emoji: { ...template.emoji, enabled: true } };

/** Moves the start or the end of a word by `deltaMs`; the word keeps at least `MIN_WORD_MS` and never starts before 0. */
export const nudgeWord = (
  words: readonly CaptionWord[],
  index: number,
  edge: "start" | "end",
  deltaMs: number,
): CaptionWord[] => {
  const word = words[index];
  if (!word) return [...words];
  if (edge === "start") {
    const startMs = Math.max(
      0,
      Math.min(word.startMs + deltaMs, word.endMs - MIN_WORD_MS),
    );
    return replaceAt(words, index, { ...word, startMs });
  }
  const endMs = Math.max(word.startMs + MIN_WORD_MS, word.endMs + deltaMs);
  return replaceAt(words, index, { ...word, endMs });
};

export const removeWord = (
  words: readonly CaptionWord[],
  index: number,
): CaptionWord[] => words.filter((_, i) => i !== index);

/** The index range `[from, to)` of one phrase: the words that are on screen together. */
export interface PhraseRange {
  from: number;
  to: number;
}

/** Cuts the words into the phrases the caption shows, in order, so a correction is made where it is read. */
export const phraseRanges = (
  words: readonly CaptionWord[],
  paging: PagingStyle = "sentence",
): PhraseRange[] => {
  let from = 0;
  return buildPages(words, undefined, paging).map((page) => {
    const range = { from, to: from + page.words.length };
    from = range.to;
    return range;
  });
};

/** Maps a word's timestamp (ms in source video time) into clamped design timeline seconds. */
export const wordDesignTime = (
  word: Pick<CaptionWord, "startMs">,
  caption: SkippingClip,
): number =>
  Math.min(
    caption.start + caption.duration,
    Math.max(caption.start, clipTimeOf(caption, word.startMs / 1000)),
  );

/** The words as the finished video says them: in a video with parts left out, without those and at their new times. */
export const wordsAsPlayed = (
  words: readonly CaptionWord[],
  caption: SkippingClip | undefined,
): readonly CaptionWord[] => {
  if (!caption?.skips?.length) return words;
  const end = caption.start + caption.duration;
  const timeOf = (ms: number) =>
    Math.min(end, Math.max(caption.start, clipTimeOf(caption, ms / 1000)));
  return audibleWords([...words], caption.skips).flatMap((word) => {
    const from = timeOf(word.startMs);
    const to = timeOf(word.endMs);
    if (to <= from) return [];
    return [
      {
        ...word,
        startMs: Math.round(from * 1000),
        endMs: Math.round(to * 1000),
      },
    ];
  });
};

/**
 * Replaces the words of one caption page (`[startIndex, startIndex + count)`) with
 * whitespace-separated tokens from `nextText`. Preserves per-word timing and styling
 * when the word count is unchanged; otherwise the words that did not change keep their
 * time and marks, and only the words that were edited are timed again (`retimeSlice`).
 */
export const replacePageWords = (
  words: readonly CaptionWord[],
  startIndex: number,
  count: number,
  nextText: string,
): CaptionWord[] => {
  if (count <= 0 || startIndex < 0 || startIndex + count > words.length) {
    return [...words];
  }
  const tokens = nextText.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [...words];

  const slice = words.slice(startIndex, startIndex + count);
  const replacement: CaptionWord[] =
    tokens.length === count
      ? slice.map((word, i) => ({ ...word, text: tokens[i]! }))
      : retimeSlice(
          slice,
          tokens,
          {
            before: words[startIndex - 1]?.endMs ?? 0,
            after:
              words[startIndex + count]?.startMs ?? Number.POSITIVE_INFINITY,
          },
          MIN_WORD_MS,
        );

  return [
    ...words.slice(0, startIndex),
    ...replacement,
    ...words.slice(startIndex + count),
  ];
};

/** The emoji picked for words of a page, by their place in the page; `undefined` takes one off. */
export type EmojiPicks = Readonly<Record<number, string | undefined>>;

/** One page as edited on the video: its new text, then the emojis picked for the words of that text. */
export const editPageWords = (
  words: readonly CaptionWord[],
  startIndex: number,
  count: number,
  text: string,
  picks: EmojiPicks,
): CaptionWord[] => {
  const next = replacePageWords(words, startIndex, count, text);
  const pageEnd = next.length - (words.length - startIndex - count);
  return Object.entries(picks).reduce((done, [place, emoji]) => {
    const index = startIndex + Number(place);
    return index < pageEnd ? setWordEmoji(done, index, emoji) : done;
  }, next);
};
