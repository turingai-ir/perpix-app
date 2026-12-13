import type { CaptionWord } from "@perpix/caption-renderer";

/** An emoji a run put on a word, found again by the word's start: positions move when words are added or removed. */
export type AutoEmoji = [startMs: number, emoji: string];

export interface EmojiPick {
  index: number;
  emoji: string;
}

/** The words without the emojis the run before put there. One the user changed since is theirs and stays. */
export const removeAutoEmojis = (
  words: readonly CaptionWord[],
  placed: readonly AutoEmoji[],
): CaptionWord[] =>
  words.map((word) => {
    const auto = placed.some(
      ([startMs, emoji]) => startMs === word.startMs && emoji === word.emoji,
    );
    if (!auto) return word;
    const { emoji: _emoji, ...rest } = word;
    return rest;
  });

/** The picked emojis on their words; a word that already has one keeps it. */
export const applyEmojis = (
  words: readonly CaptionWord[],
  picks: readonly EmojiPick[],
): { words: CaptionWord[]; placed: AutoEmoji[] } => {
  const placed: AutoEmoji[] = [];
  const picked = new Map(picks.map(({ index, emoji }) => [index, emoji]));
  const next = words.map((word, index) => {
    const emoji = picked.get(index);
    if (!emoji || word.emoji) return word;
    placed.push([word.startMs, emoji]);
    return { ...word, emoji };
  });
  return { words: next, placed };
};
