export const SLOWEST = 60;
export const FASTEST = 240;
export const SPEED_STEP = 5;
/** How long the text takes to get going or to stand still when the voice starts or stops, in seconds. */
const EASE = 0.3;

export const TEXT_SIZES = ["small", "medium", "large"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export const countWords = (script: string): number =>
  script.split(/\s+/).filter((part) => /[\p{L}\p{N}]/u.test(part)).length;

/** How long reading the script takes, in seconds. */
export const readingTime = (script: string, wordsPerMinute: number): number =>
  (countWords(script) / wordsPerMinute) * 60;

/** How fast a text this high moves so its words pass at `wordsPerMinute`, in pixels per second. */
export const scrollSpeed = (
  height: number,
  words: number,
  wordsPerMinute: number,
): number => (words > 0 ? (height / words) * (wordsPerMinute / 60) : 0);

/** The share of its full speed the text moves at, `passed` seconds on: it eases in and out, never jumps. */
export const easePace = (
  pace: number,
  moving: boolean,
  passed: number,
): number => {
  const step = passed / EASE;
  return moving ? Math.min(1, pace + step) : Math.max(0, pace - step);
};
