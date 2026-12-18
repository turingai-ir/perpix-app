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
      paging: current.layout.paging,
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

/** How the words are grouped: one word, one sentence, or automatically (whole sentences up to ten words). */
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

/** A preset framed for its gallery card: its own look, font, and paging, centered without safe-zone offset. */
export const previewTemplate = (config: unknown): CaptionTemplate => {
  const next = normalizeTemplate(config);
  return {
    ...next,
    layout: { ...next.layout, anchor: "middle", safeZone: "none" },
  };
};

/** Fixed word length for style cards so every enter/active animation and quick decoration has settled by midpoint. */
const SAMPLE_WORD_MS = 600;

/**
 * A few of the caption's own words spaced evenly from 0, with one word marked
 * as key (unless already tagged) and `timeMs` halfway through it so role-based
 * colors, decorations, and active/upcoming/spoken states are all visible.
 */
export const sampleOf = (
  words: readonly CaptionWord[],
): { words: CaptionWord[]; timeMs: number } => {
  const first = words.slice(0, 4);
  if (first.length === 0) return { words: [], timeMs: 0 };
  const hasKey = first.some((word) => word.role || word.emphasis);
  const focus = Math.min(1, first.length - 1);
  const timed = first.map((word, index) => ({
    ...word,
    startMs: index * SAMPLE_WORD_MS,
    endMs: (index + 1) * SAMPLE_WORD_MS,
    ...(hasKey || index !== focus ? {} : { emphasis: true }),
  }));
  const current = timed[focus];
  return {
    words: timed,
    timeMs: current ? (current.startMs + current.endMs) / 2 : 0,
  };
};
