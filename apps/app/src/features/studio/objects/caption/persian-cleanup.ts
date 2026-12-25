import type { CaptionWord } from "@perpix/caption-renderer";

const ZWNJ = "\u200c";

/** Normalises Arabic letters, punctuation spacing, and common detached Persian affixes in one string. */
export function cleanPersianText(input: string): string {
  return input
    .replaceAll("ي", "ی")
    .replaceAll("ى", "ی")
    .replaceAll("ك", "ک")
    .replaceAll("\u200c\u200c", ZWNJ)
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ +([،.؟!؛:»])/g, "$1")
    .replace(/(«) +/g, "$1")
    .replace(/(^|\s)(ن?می) +([\u0621-\u06CC])/g, `$1$2${ZWNJ}$3`)
    .replace(
      /([\u0621-\u06CC]) +(های|هایی|ها)(?=$|[\s،.؟!؛:»])/g,
      `$1${ZWNJ}$2`,
    )
    .trim();
}

/** Normalises text for accent/letter-insensitive search inside Persian & Latin transcripts. */
export const normalizeSearch = (input: string): string =>
  input
    .replaceAll("ي", "ی")
    .replaceAll("ى", "ی")
    .replaceAll("ك", "ک")
    .toLowerCase()
    .trim();

/** Cleans every word in place (immutably) and reports how many changed. */
export function cleanCaptionWords(words: readonly CaptionWord[]): {
  words: CaptionWord[];
  changed: number;
} {
  let changed = 0;
  const next = words.map((word) => {
    const cleaned = cleanPersianText(word.text);
    if (cleaned === word.text) return word;
    changed += 1;
    return { ...word, text: cleaned };
  });
  return { words: next, changed };
}
