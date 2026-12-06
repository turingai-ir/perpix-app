import type { CaptionWord } from "@perpix/caption-renderer";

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
