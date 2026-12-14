/**
 * The categories a designed style is filed under, in the order the editor lists them. A preset file names one to
 * three of them in its `tags`; the editor shows each by its own label, so these keys never reach the user.
 */
export const PRESET_TAGS = [
  "hype",
  "karaoke",
  "minimal",
  "boxed",
  "glow",
  "cinematic",
  "playful",
  "retro",
  "education",
  "music",
] as const;

export type PresetTag = (typeof PRESET_TAGS)[number];

export const isPresetTag = (value: string): value is PresetTag =>
  (PRESET_TAGS as readonly string[]).includes(value);
