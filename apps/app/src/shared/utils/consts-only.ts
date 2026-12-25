//////////////////////////////////////////////////////////////////////
export const LANGUAGES = {
  ENGLISH: "en",
  FARSI: "fa",
} as const;
export type Language = (typeof LANGUAGES)[keyof typeof LANGUAGES];
//////////////////////////////////////////////////////////////////////

//
export const THEMES = {
  SYSTEM: "system",
  LIGHT: "light",
  DARK: "dark",
  /** Dark with deeper surfaces, for subscribers; without a plan it is the plain dark theme. */
  OBSIDIAN: "obsidian",
} as const;
export type Theme = (typeof THEMES)[keyof typeof THEMES];

// SIZES

export const APP_LAYOUT_SIDEBAR_WIDTH = "18rem";
