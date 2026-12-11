import {
  normalizeTemplate,
  type Anchor,
  type CaptionTemplate,
  type CaptionWord,
} from "@perpix/caption-renderer";
import { isUserFont } from "../../model/user-font";
import { isStudioFont } from "./studio-fonts";

const SPEAKER_ROLE = /^speaker\d+$/;

/** A preset's look in place of the caption's, keeping where the user put it and the font the user picked. */
export const withPreset = (
  current: CaptionTemplate,
  config: unknown,
): CaptionTemplate => {
  const next = normalizeTemplate(config);
  const keepsFont =
    isUserFont(current.base.font.family) ||
    isStudioFont(current.base.font.family);
  // The colours of the speakers are the user's, not the style's, so they stay when a style is picked.
  const speakers = Object.fromEntries(
    Object.entries(current.roles).filter(([name]) => SPEAKER_ROLE.test(name)),
  );
  return {
    ...next,
    roles: { ...next.roles, ...speakers },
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
