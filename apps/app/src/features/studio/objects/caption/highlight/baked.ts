import { NORMAL_ROLE, type CaptionWord } from "@perpix/caption-renderer";

import type { CaptionHighlight } from "../caption-model";

/**
 * Captions saved while a highlight was written into the words themselves carry what it changed (`undo` and
 * `autoEmojis`). It is taken out of the words again and kept as the layer over them.
 */

/** One character per word saying how it is marked: a key word, a plain one, one with a role of its own, or none. */
const marksOf = (words: readonly CaptionWord[]): string =>
  words
    .map((word) => {
      if (word.emphasis === true) return "k";
      if (word.role === NORMAL_ROLE) return "n";
      return word.role ? "r" : "-";
    })
    .join("");

export const liftHighlight = <
  T extends { words: CaptionWord[]; highlight?: CaptionHighlight },
>(
  caption: T,
): T => {
  const { undo, autoEmojis, ...highlight } = caption.highlight ?? {};
  if (!undo && !autoEmojis) return caption;
  const placed = new Map(autoEmojis);
  const emojis: [number, string][] = [];
  // Marks the user changed since the run are theirs now and stay.
  const untouched = undo !== undefined && marksOf(caption.words) === undo.marks;
  const earlier = new Map(
    untouched ? undo.words.map(([index, ...marks]) => [index, marks]) : [],
  );
  const keys: number[] = [];
  const words = caption.words.map((word, index) => {
    let next = word;
    const marks = earlier.get(index);
    if (marks) {
      if (word.emphasis === true) keys.push(word.startMs);
      const { emphasis: _emphasis, role: _role, ...rest } = next;
      next = {
        ...rest,
        ...(marks[0] === null ? {} : { emphasis: marks[0] }),
        ...(marks[1] === null ? {} : { role: marks[1] }),
      };
    }
    if (word.emoji && placed.get(word.startMs) === word.emoji) {
      emojis.push([word.startMs, word.emoji]);
      const { emoji: _emoji, ...rest } = next;
      next = rest;
    }
    return next;
  });
  const on = keys.length > 0 || emojis.length > 0;
  return {
    ...caption,
    words,
    highlight: {
      ...highlight,
      on,
      ...(on ? { picks: { keys, emojis } } : {}),
    },
  };
};
