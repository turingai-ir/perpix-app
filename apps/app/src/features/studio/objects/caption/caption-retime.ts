import type { CaptionWord } from "@perpix/caption-renderer";

/** Where the words around the edited ones are: the end of the one before and the start of the one after. */
export interface RetimeBounds {
  before: number;
  after: number;
}

/** How long a word typed in with no room of its own is given, when the pause it lands in is long enough. */
const INSERTED_MS = 250;

type Segment =
  | { kind: "keep"; word: CaptionWord }
  | { kind: "change"; old: CaptionWord[]; tokens: string[] };

/** Which old words stay as the new text: the longest run of words common to both, found by position. */
const align = (
  old: readonly CaptionWord[],
  tokens: readonly string[],
): Segment[] => {
  const table = Array.from({ length: old.length + 1 }, () =>
    Array.from({ length: tokens.length + 1 }, () => 0),
  );
  for (let i = old.length - 1; i >= 0; i--) {
    for (let j = tokens.length - 1; j >= 0; j--) {
      table[i]![j] =
        old[i]!.text === tokens[j]
          ? table[i + 1]![j + 1]! + 1
          : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
    }
  }
  const segments: Segment[] = [];
  let removed: CaptionWord[] = [];
  let added: string[] = [];
  const close = () => {
    if (removed.length > 0 || added.length > 0) {
      segments.push({ kind: "change", old: removed, tokens: added });
    }
    removed = [];
    added = [];
  };
  let i = 0;
  let j = 0;
  while (i < old.length || j < tokens.length) {
    if (i < old.length && j < tokens.length && old[i]!.text === tokens[j]) {
      close();
      segments.push({ kind: "keep", word: old[i]! });
      i++;
      j++;
    } else if (
      j >= tokens.length ||
      (i < old.length && table[i + 1]![j]! >= table[i]![j + 1]!)
    ) {
      removed.push(old[i++]!);
    } else {
      added.push(tokens[j++]!);
    }
  }
  close();
  return segments;
};

/**
 * The marks of a word that stay on the words typed in its place; the emoji sits on the first of them only. The
 * speaker is every word's: whoever said the old words says the new ones.
 */
const marks = (from: CaptionWord, first: boolean) => ({
  ...(from.emphasis === undefined ? {} : { emphasis: from.emphasis }),
  ...(from.role === undefined ? {} : { role: from.role }),
  ...(from.speaker === undefined ? {} : { speaker: from.speaker }),
  ...(first && from.emoji !== undefined ? { emoji: from.emoji } : {}),
});

/** A word added after `left` is said by the same speaker and carries no other mark. */
const speaking = (left: CaptionWord | undefined): CaptionWord | undefined =>
  left?.speaker === undefined
    ? undefined
    : { text: "", startMs: 0, endMs: 0, speaker: left.speaker };

/** `tokens` laid over `[start, end)` one after the other, each as long as its share of the letters, none under `minMs`. */
const spread = (
  tokens: readonly string[],
  start: number,
  end: number,
  minMs: number,
  style?: CaptionWord,
): CaptionWord[] => {
  const weights = tokens.map((token) => Math.max(1, [...token].length));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const span = end - start;
  const floor = Math.min(minMs, Math.floor(span / tokens.length));
  const free = span - floor * tokens.length;
  let used = 0;
  let cursor = start;
  return tokens.map((text, index) => {
    used += weights[index]!;
    const stop =
      index === tokens.length - 1
        ? end
        : start + floor * (index + 1) + Math.round((free * used) / total);
    const word: CaptionWord = {
      text,
      startMs: cursor,
      endMs: stop,
      ...(style ? marks(style, index === 0) : {}),
    };
    cursor = stop;
    return word;
  });
};

/** The words of the whole slice shared out again over the room there is: the way out when nothing finer fits. */
const shareAll = (
  old: readonly CaptionWord[],
  tokens: readonly string[],
  { before, after }: RetimeBounds,
  minMs: number,
): CaptionWord[] => {
  const need = tokens.length * minMs;
  let start = old[0]!.startMs;
  let end = old[old.length - 1]!.endMs;
  if (end - start < need) {
    end = Math.min(after, start + need);
    start = Math.max(before, end - need);
  }
  const styled = old.find((word) => word.emphasis || word.role) ?? old[0]!;
  return spread(tokens, start, end, minMs, styled);
};

/** Whether the words are in order, long enough and inside the bounds. */
const fits = (
  words: readonly CaptionWord[],
  { before, after }: RetimeBounds,
  minMs: number,
) =>
  words.every(
    (word, index) =>
      word.endMs - word.startMs >= minMs &&
      word.startMs >= (words[index - 1]?.endMs ?? before) &&
      word.endMs <= after,
  );

/**
 * The words for `tokens` (the text after an edit) in place of `old` (the words it replaces). A word that did not change
 * keeps its time and its marks, so the highlight of everything else still follows the voice. Words typed in the place of
 * others take the time of the ones they replace, by the length of their letters; a word added takes room from the pause
 * it lands in, or, when there is none, from the words beside it. When even that cannot fit, the slice shares its span.
 */
export const retimeSlice = (
  old: readonly CaptionWord[],
  tokens: readonly string[],
  bounds: RetimeBounds,
  minMs: number,
): CaptionWord[] => {
  if (old.length === 0 || tokens.length === 0) return [];
  const segments = align(old, tokens);
  const result: CaptionWord[] = [];
  // How far the start of the next kept word has been pushed to make room for a word added before it.
  let pushed = 0;

  for (const [index, segment] of segments.entries()) {
    if (segment.kind === "keep") {
      const word = { ...segment.word, startMs: segment.word.startMs + pushed };
      pushed = 0;
      result.push(word);
      continue;
    }
    if (segment.tokens.length === 0) continue;
    if (segment.old.length > 0) {
      const first = segment.old[0]!;
      const last = segment.old[segment.old.length - 1]!;
      const styled =
        segment.old.find((word) => word.emphasis || word.role) ?? first;
      const emoji = segment.old.find((word) => word.emoji !== undefined);
      result.push(
        ...spread(segment.tokens, first.startMs + pushed, last.endMs, minMs, {
          ...styled,
          ...(emoji ? { emoji: emoji.emoji } : {}),
          // The words that replace a stretch are said by whoever began it.
          ...(first.speaker === undefined ? {} : { speaker: first.speaker }),
        }),
      );
      pushed = 0;
      continue;
    }
    const added = segment.tokens.length;
    const left = result[result.length - 1];
    const next = segments[index + 1];
    const right =
      next?.kind === "keep"
        ? next.word.startMs
        : next?.kind === "change"
          ? (next.old[0]?.startMs ?? bounds.after)
          : bounds.after;
    const from = left?.endMs ?? bounds.before;
    const room = right - from;
    const want = added * minMs;
    if (room >= want) {
      const size = Math.min(room, added * INSERTED_MS);
      result.push(
        ...spread(segment.tokens, from, from + size, minMs, speaking(left)),
      );
      continue;
    }
    // No pause to take: the word before gives up the end of its time, and the one after the start of its.
    const deficit = want - room;
    const fromLeft = left
      ? Math.min(Math.ceil(deficit / 2), left.endMs - left.startMs - minMs)
      : 0;
    const fromRight = deficit - Math.max(0, fromLeft);
    if (left && fromLeft > 0) {
      result[result.length - 1] = { ...left, endMs: left.endMs - fromLeft };
    }
    const start = from - Math.max(0, fromLeft);
    result.push(
      ...spread(segment.tokens, start, start + want, minMs, speaking(left)),
    );
    pushed = Math.max(0, fromRight - Math.max(0, room));
  }

  return fits(result, bounds, minMs) && result.length === tokens.length
    ? result
    : shareAll(old, tokens, bounds, minMs);
};
