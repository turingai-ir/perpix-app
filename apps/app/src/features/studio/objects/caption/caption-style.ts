import {
  normalizeTemplate,
  type Anchor,
  type CaptionTemplate,
  type CaptionWord,
  type PagingStyle,
} from "@perpix/caption-renderer";
import { isUserFont } from "../../model/user-font";
import { isStudioFont } from "./studio-fonts";

/** A preset's look in place of the caption's, keeping where the user put it and the font the user picked. */
export const withPreset = (
  current: CaptionTemplate,
  config: unknown,
): CaptionTemplate => {
  const next = normalizeTemplate(config);
  const keepsFont =
    isUserFont(current.base.font.family) ||
    isStudioFont(current.base.font.family);
  return {
    ...next,
    base: keepsFont
      ? {
          ...next.base,
          font: { ...next.base.font, family: current.base.font.family },
        }
      : next.base,
    layout: {
      ...next.layout,
      anchor: current.layout.anchor,
      safeZone: current.layout.safeZone,
      paging:
        current.layout.paging === "count"
          ? next.layout.paging
          : current.layout.paging,
    },
  };
};

/** The caption drawn in `family`; every other part of its look stays. */
export const withFont = (
  template: CaptionTemplate,
  family: string,
): CaptionTemplate => ({
  ...template,
  base: { ...template.base, font: { ...template.base.font, family } },
});

export const withAnchor = (
  template: CaptionTemplate,
  anchor: Anchor,
): CaptionTemplate => ({
  ...template,
  layout: { ...template.layout, anchor },
});

/** How many words one caption shows together, at least one and at most `MAX_WORDS_PER_PAGE`. */
export const MAX_WORDS_PER_PAGE = 8;
export const withWordsPerPage = (
  template: CaptionTemplate,
  count: number,
): CaptionTemplate => ({
  ...template,
  layout: {
    ...template.layout,
    wordsPerPage: Math.min(MAX_WORDS_PER_PAGE, Math.max(1, Math.round(count))),
  },
});

/** How the words are grouped: by the count the user picks, or one of the styles that decide for themselves. */
export const withPaging = (
  template: CaptionTemplate,
  paging: PagingStyle,
): CaptionTemplate => ({
  ...template,
  layout: { ...template.layout, paging },
});

export const withSafeZone = (
  template: CaptionTemplate,
  reels: boolean,
): CaptionTemplate => ({
  ...template,
  layout: { ...template.layout, safeZone: reels ? "reels" : "none" },
});

/** A few of the caption's own words, from 0, and a moment in which the second is being said: what a style card shows. */
export const sampleOf = (
  words: readonly CaptionWord[],
): { words: CaptionWord[]; timeMs: number } => {
  const first = words.slice(0, 4);
  const origin = first[0]?.startMs ?? 0;
  const shifted = first.map((word) => ({
    ...word,
    startMs: word.startMs - origin,
    endMs: word.endMs - origin,
  }));
  const second = shifted[1] ?? shifted[0];
  return {
    words: shifted,
    timeMs: second ? (second.startMs + second.endMs) / 2 : 0,
  };
};
