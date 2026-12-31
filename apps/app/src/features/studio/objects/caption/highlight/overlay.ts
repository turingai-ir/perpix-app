import {
  NORMAL_ROLE,
  type CaptionTemplate,
  type CaptionWord,
} from "@perpix/caption-renderer";

import type { Span } from "../../../model/skips";
import { audibleWords } from "../audible-words";
import type { CaptionHighlight } from "../caption-model";
import { withEmojiShown } from "../caption-words";
import { withKeyRole } from "./key-words";

/**
 * The words with the highlight drawn over them; the words given are not touched. A word the user marked or gave
 * an emoji (an empty one says "none") keeps their choice.
 */
export const overlayWords = (
  words: readonly CaptionWord[],
  highlight: CaptionHighlight | undefined,
): readonly CaptionWord[] =>
  highlight?.on && highlight.picks
    ? drawnOver(words, highlight, highlight.picks)
    : words;

const drawnOver = (
  words: readonly CaptionWord[],
  highlight: CaptionHighlight,
  picks: NonNullable<CaptionHighlight["picks"]>,
): CaptionWord[] => {
  const keys = new Set(picks.keys);
  const emojis = new Map(highlight.emojis === false ? [] : picks.emojis);
  return words.map((word) => {
    let marked = word;
    if (word.emphasis === undefined && word.role === undefined) {
      marked = keys.has(word.startMs)
        ? { ...word, emphasis: true }
        : { ...word, role: NORMAL_ROLE };
    }
    const emoji =
      word.emoji === undefined ? emojis.get(word.startMs) : undefined;
    return emoji ? { ...marked, emoji } : marked;
  });
};

interface Shown {
  words: CaptionWord[];
  template: CaptionTemplate;
}

interface Kept {
  template: CaptionTemplate;
  highlight: CaptionHighlight | undefined;
  textScale: number;
  shown: Shown;
}

const sized = (template: CaptionTemplate, scale: number): CaptionTemplate => {
  if (scale === 1) return template;
  const { font } = template.base;
  return {
    ...template,
    base: { ...template.base, font: { ...font, size: font.size * scale } },
  };
};

/** The renderer lays a page out again for new objects, so one answer is kept until something changes. */
const kept = new WeakMap<CaptionWord[], Kept>();

/**
 * What is drawn for a caption: its own words and style at the caption's text size, with the highlight over them
 * while it is on. A style that hides emojis still shows the ones on the words, without being changed itself.
 */
export const shownCaption = ({
  words: all,
  skips,
  template,
  highlight,
  textScale = 1,
}: Shown & {
  skips?: readonly Span[];
  highlight?: CaptionHighlight;
  textScale?: number;
}): Shown => {
  // What was cut from the video is not said any more, and is not shown beside its neighbours.
  const words = audibleWords(all, skips);
  const picks = highlight?.on ? highlight.picks : undefined;
  const asSaved = textScale === 1 && !picks;
  if (asSaved && withEmojiShown(template, words) === template) {
    return { words, template };
  }
  const last = kept.get(words);
  if (
    last?.template === template &&
    last.highlight === highlight &&
    last.textScale === textScale
  ) {
    return last.shown;
  }
  const over = highlight && picks ? drawnOver(words, highlight, picks) : words;
  const styled = picks ? withKeyRole(template) : template;
  const shown = {
    words: over,
    template: sized(withEmojiShown(styled, over), textScale),
  };
  kept.set(words, { template, highlight, textScale, shown });
  return shown;
};
