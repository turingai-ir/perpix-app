import type { CaptionTemplate } from "@perpix/caption-renderer";

/** How a key word looks in a template that does not say: bigger, bolder and brighter, never colour alone. */
export const DEFAULT_KEY_STYLE = { color: "#ffd400", scale: 1.12, weight: 800 };

/** The template, with a key style if it had none: without one the mark on a word would show nothing. */
export const withKeyRole = (template: CaptionTemplate): CaptionTemplate =>
  template.roles.key
    ? template
    : { ...template, roles: { ...template.roles, key: DEFAULT_KEY_STYLE } };
