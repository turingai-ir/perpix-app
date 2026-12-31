import type { CaptionWord } from "@perpix/caption-renderer";

import type { Span } from "../../model/skips";

const kept = new WeakMap<
  readonly CaptionWord[],
  { skips: readonly Span[]; heard: CaptionWord[] }
>();

/**
 * The words that are still heard in a video with parts left out: a word is gone when its middle is in one of them,
 * as `model/word-cuts` says too. The same array is answered while words and cuts stay as they are, as the drawing
 * of a caption is kept by it.
 */
export const audibleWords = (
  words: CaptionWord[],
  skips: readonly Span[] | undefined,
): CaptionWord[] => {
  if (!skips?.length) return words;
  const last = kept.get(words);
  if (last?.skips === skips) return last.heard;
  const heard = words.filter(({ startMs, endMs }) => {
    const middle = (startMs + endMs) / 2000;
    return !skips.some(([from, to]) => middle >= from && middle < to);
  });
  const answer = heard.length === words.length ? words : heard;
  kept.set(words, { skips, heard: answer });
  return answer;
};

/** An edit made to the heard words, as the canvas shows them, with the cut ones kept in their places. */
export const editHeard = (
  words: CaptionWord[],
  skips: readonly Span[] | undefined,
  edit: (heard: CaptionWord[]) => CaptionWord[],
): CaptionWord[] => {
  const heard = audibleWords(words, skips);
  if (heard === words) return edit(words);
  const shown = new Set(heard);
  return [...edit(heard), ...words.filter((word) => !shown.has(word))].sort(
    (a, b) => a.startMs - b.startMs,
  );
};
