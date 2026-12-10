export interface Correction {
  /** What the speech recognizer wrote. */
  heard: string;
  /** What the user changed it to. */
  preferred: string;
}

/** A longer text than this is not compared: it costs more than it is worth and is not a quick correction. */
const MAX_WORDS = 1500;
const MAX_CORRECTIONS = 20;

/** The lengths of the longest common run of words, for every pair of positions: `table[i][j]` is for `[i..)`, `[j..)`. */
const commonLengths = (before: readonly string[], after: readonly string[]) => {
  const table = Array.from({ length: before.length + 1 }, () =>
    Array.from({ length: after.length + 1 }, () => 0),
  );
  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      table[i]![j] =
        before[i] === after[j]
          ? table[i + 1]![j + 1]! + 1
          : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
    }
  }
  return table;
};

/**
 * The words the user replaced: a run of words that is gone and a run that took its place. A word that was only
 * added or only removed is an edit of the text, not a correction of what was heard, so it is left out.
 */
export const wordCorrections = (
  before: readonly string[],
  after: readonly string[],
): Correction[] => {
  if (before.length > MAX_WORDS || after.length > MAX_WORDS) return [];
  const table = commonLengths(before, after);
  const found: Correction[] = [];
  let removed: string[] = [];
  let added: string[] = [];
  const close = () => {
    if (removed.length > 0 && added.length > 0) {
      found.push({ heard: removed.join(" "), preferred: added.join(" ") });
    }
    removed = [];
    added = [];
  };

  let i = 0;
  let j = 0;
  while (i < before.length || j < after.length) {
    if (i < before.length && j < after.length && before[i] === after[j]) {
      close();
      i++;
      j++;
    } else if (
      j >= after.length ||
      (i < before.length && table[i + 1]![j]! >= table[i]![j + 1]!)
    ) {
      removed.push(before[i++]!);
    } else {
      added.push(after[j++]!);
    }
  }
  close();
  return found.slice(0, MAX_CORRECTIONS);
};
