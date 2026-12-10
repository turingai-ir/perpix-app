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

/** One character per word saying how it is marked: a key word, a plain one, one with a role of its own, or none. */
export const marksOf = (words: readonly CaptionWord[]): string =>
  words
    .map((word) =>
      word.emphasis === true
        ? "k"
        : word.role === NORMAL_ROLE
          ? "n"
          : word.role
            ? "r"
            : "-",
    )
    .join("");

export interface HighlightUndo {
  words: [number, boolean | null, string | null][];
  marks: string;
  addedKeyRole: boolean;
}

/** What `applyKeyWords` changed, as an undo: the earlier marks of the words whose marks differ, and the new marks. */
export const undoOf = (
  before: readonly CaptionWord[],
  after: readonly CaptionWord[],
  addedKeyRole: boolean,
): HighlightUndo => ({
  words: before.flatMap(
    (word, index): [number, boolean | null, string | null][] => {
      const now = after[index];
      return now?.emphasis === word.emphasis && now?.role === word.role
        ? []
        : [[index, word.emphasis ?? null, word.role ?? null]];
    },
  ),
  marks: marksOf(after),
  addedKeyRole,
});

/** Whether the undo still applies: the words were not added, removed or re-marked since the run. */
export const canUndo = (
  words: readonly CaptionWord[],
  undo: HighlightUndo | undefined,
): undo is HighlightUndo => undo !== undefined && marksOf(words) === undo.marks;

/** The words with their earlier marks back; text, times and emoji are as the user has them now. */
export const undoKeyWords = (
  words: readonly CaptionWord[],
  undo: HighlightUndo,
): CaptionWord[] => {
  const earlier = new Map(
    undo.words.map(([index, ...marks]) => [index, marks]),
  );
  return words.map((word, index) => {
    const marks = earlier.get(index);
    if (!marks) return word;
    const { emphasis: _emphasis, role: _role, ...rest } = word;
    return {
      ...rest,
      ...(marks[0] === null ? {} : { emphasis: marks[0] }),
      ...(marks[1] === null ? {} : { role: marks[1] }),
    };
  });
};

/** How a key word looks in a template that does not say: bigger, bolder and brighter, never colour alone. */
export const DEFAULT_KEY_STYLE = { color: "#ffd400", scale: 1.12, weight: 800 };

/** The template, with a key style if it had none: without one the mark on a word would show nothing. */
export const withKeyRole = (template: CaptionTemplate): CaptionTemplate =>
  template.roles.key
    ? template
    : { ...template, roles: { ...template.roles, key: DEFAULT_KEY_STYLE } };

/** The template as it was before the run gave it a key style: that style taken off again, if it is still the one given. */
export const withoutAddedKeyRole = (
  template: CaptionTemplate,
): CaptionTemplate => {
  const key = template.roles.key;
  if (!key || JSON.stringify(key) !== JSON.stringify(DEFAULT_KEY_STYLE)) {
    return template;
  }
  const { key: _key, ...roles } = template.roles;
  return { ...template, roles };
};
