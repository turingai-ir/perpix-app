import {
  NORMAL_ROLE,
  type CaptionTemplate,
  type CaptionWord,
} from "@perpix/caption-renderer";

/**
 * The words of a caption after "smart highlight": the chosen ones are key words and every other word is plain,
 * so the template's own rules (such as "the longest word of a page") do not mark another word as well.
 * A word the user gave a role of their own is left as it is. The same rules are used by every app.
 */
export const applyKeyWords = (
  words: readonly CaptionWord[],
  keyIndices: readonly number[],
): CaptionWord[] => {
  const keys = new Set(keyIndices);
  return words.map((word, index) => {
    if (word.role && word.role !== NORMAL_ROLE) return word;
    const { emphasis: _emphasis, role: _role, ...rest } = word;
    return keys.has(index)
      ? { ...rest, emphasis: true }
      : { ...rest, role: NORMAL_ROLE };
  });
};

/** How a key word looks in a template that does not say: bigger, bolder and brighter, never colour alone. */
const DEFAULT_KEY_STYLE = { color: "#ffd400", scale: 1.12, weight: 800 };

/** The template, with a key style if it had none: without one the mark on a word would show nothing. */
export const withKeyRole = (template: CaptionTemplate): CaptionTemplate =>
  template.roles.key
    ? template
    : { ...template, roles: { ...template.roles, key: DEFAULT_KEY_STYLE } };
