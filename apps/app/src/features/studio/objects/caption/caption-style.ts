import {
  normalizeTemplate,
  type Anchor,
  type CaptionTemplate,
  type CaptionWord,
} from "@perpix/caption-renderer";

/** A preset's look in place of the caption's, keeping where the user put it. */
export const withPreset = (
  current: CaptionTemplate,
  config: unknown,
): CaptionTemplate => {
  const next = normalizeTemplate(config);
  return {
    ...next,
    layout: {
      ...next.layout,
      anchor: current.layout.anchor,
      safeZone: current.layout.safeZone,
    },
  };
};

export const withAnchor = (
  template: CaptionTemplate,
  anchor: Anchor,
): CaptionTemplate => ({
  ...template,
  layout: { ...template.layout, anchor },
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
