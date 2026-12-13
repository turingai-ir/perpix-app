import type { CaptionTemplate, CaptionWord } from "@perpix/caption-renderer";

import type { CaptionHighlight } from "../caption-model";
import { withEmojiShown } from "../caption-words";
import { applyEmojis, removeAutoEmojis, type EmojiPick } from "./emojis";
import type { HighlightDensity } from "./highlights";
import {
  applyKeyWords,
  canUndo,
  undoKeyWords,
  undoOf,
  withKeyRole,
  withoutAddedKeyRole,
  type HighlightUndo,
} from "./key-words";

export interface HighlightedCaption {
  words: readonly CaptionWord[];
  template: CaptionTemplate;
  highlight?: CaptionHighlight;
}

/** The user's choice about auto emoji, when they made one. */
const emojiChoice = (highlight?: CaptionHighlight) =>
  highlight?.emojis === undefined ? {} : { emojis: highlight.emojis };

/** What one run of "smart highlight" changes on a caption, from the server's answer. */
export const highlightPatch = (
  caption: HighlightedCaption,
  picks: { keyIndices: readonly number[]; emojis: readonly EmojiPick[] },
  density: HighlightDensity,
) => {
  const cleared = removeAutoEmojis(
    caption.words,
    caption.highlight?.autoEmojis ?? [],
  );
  const marked = applyKeyWords(cleared, picks.keyIndices);
  const { words, placed } = applyEmojis(marked, picks.emojis);
  const keyed = withKeyRole(caption.template);
  const choice = emojiChoice(caption.highlight);
  const earlier = canUndo(caption.words, caption.highlight?.undo)
    ? caption.highlight.undo
    : undefined;
  return {
    words,
    template: placed.length > 0 ? withEmojiShown(keyed, words) : keyed,
    highlight: {
      density,
      ...choice,
      autoEmojis: placed,
      // A second run keeps the very first state to go back to, not the result of the run before.
      undo:
        earlier === undefined
          ? undoOf(caption.words, words, keyed !== caption.template)
          : undoOf(
              undoKeyWords(caption.words, earlier),
              words,
              earlier.addedKeyRole,
            ),
    },
  };
};

/** The caption as it was before the runs: their marks, their emojis and the key style they added. */
export const takeBackPatch = (
  caption: HighlightedCaption,
  undo: HighlightUndo,
) => ({
  words: removeAutoEmojis(
    undoKeyWords(caption.words, undo),
    caption.highlight?.autoEmojis ?? [],
  ),
  template: undo.addedKeyRole
    ? withoutAddedKeyRole(caption.template)
    : caption.template,
  highlight: {
    density: caption.highlight?.density ?? "medium",
    ...emojiChoice(caption.highlight),
  },
});
