import { isRtl } from "./words";

type Direction = "ltr" | "rtl";

function firstLetterDirection(text: string): Direction | undefined {
  const letter = text.match(/\p{Letter}/u)?.[0];
  if (letter) return isRtl(letter) ? "rtl" : "ltr";
}

/**
 * Which way a text reads. As its first letter says, except that a text which starts with a Latin word and is
 * mostly Persian ("iPhone رو خریدم") reads right to left.
 */
export function textDirection(text: string): Direction {
  let first: Direction | undefined;
  let rtlLead = 0;
  for (const word of text.split(/\s+/)) {
    const direction = firstLetterDirection(word);
    if (!direction) continue;
    first ??= direction;
    rtlLead += direction === "rtl" ? 1 : -1;
  }
  if (first === "rtl" || rtlLead > 0) return "rtl";
  return "ltr";
}

export function captionDirection(words: readonly string[]): Direction {
  return textDirection(words.join(" "));
}

/** Visual order for separate Persian and Latin word runs on one caption line. */
export function visualWordOrder(
  words: readonly string[],
  base: Direction,
): number[] {
  const runs: Array<{ direction: Direction; indices: number[] }> = [];
  const append = (index: number, direction: Direction) => {
    const last = runs[runs.length - 1];
    if (last?.direction === direction) last.indices.push(index);
    else runs.push({ direction, indices: [index] });
  };

  let previous = base;
  // A number goes the way of the last letters before it (UAX#9 W2, W7 and N1).
  let strong = base;
  let nextIndex = 0;
  for (let index = 0; index < words.length; index++) {
    const text = words[index];
    const letters = firstLetterDirection(text);
    if (letters) strong = letters;
    const direction =
      letters ?? (/\p{Number}/u.test(text) ? strong : undefined);
    if (!direction) continue;
    const neutral = previous === direction ? direction : base;
    while (nextIndex < index) append(nextIndex++, neutral);
    append(index, direction);
    nextIndex = index + 1;
    previous = direction;
  }
  while (nextIndex < words.length) append(nextIndex++, base);

  if (base === "rtl") runs.reverse();
  return runs.flatMap(({ direction, indices }) =>
    direction === "rtl" ? indices.reverse() : indices,
  );
}
