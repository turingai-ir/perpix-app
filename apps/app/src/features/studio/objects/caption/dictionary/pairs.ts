/** The most pairs one import may hold; the server refuses more. */
export const MAX_PAIRS = 500;

const SEPARATOR = /\s*(?:=>|->|→|\t|،|,)\s*/;

/**
 * The pairs of a pasted list, one per line: what is heard, then how it should be written, split by `=>`, `->`,
 * a tab or a comma. A line without both sides, or that changes nothing, is skipped.
 */
export const parsePairs = (text: string) =>
  text
    .split(/\r?\n/)
    .map((line) => line.split(SEPARATOR).map((part) => part.trim()))
    .filter(
      (parts): parts is [string, string] =>
        parts.length === 2 &&
        parts[0] !== "" &&
        parts[1] !== "" &&
        parts[0] !== parts[1],
    )
    .map(([heard, preferred]) => ({ heard, preferred }))
    .slice(0, MAX_PAIRS);
