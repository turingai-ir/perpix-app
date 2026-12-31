import type { Span } from "./skips";

/** From this chance on a frame starts speech; once started it goes on down to the lower one. */
const STARTS = 0.6;
const GOES_ON = 0.35;
/** A gap this short is between two sounds of a word, and a burst this short is a click, in seconds. */
const JOIN = 0.15;
const CLICK = 0.06;
/** A sound that is no speech but is within this many decibels of it (music, a clap, laughter) is not a pause. */
const LOUD_WITHIN = 14;
/** Fewer spoken frames than this is not someone speaking. */
const LEAST_SPOKEN = 0.3;

/** How loud a frame of samples (from -1 to 1) is, in decibels below the loudest there can be. */
export const loudnessOf = (samples: Float32Array): number => {
  let sum = 0;
  for (const sample of samples) sum += sample * sample;
  return 10 * Math.log10(sum / Math.max(1, samples.length) + 1e-10);
};

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[sorted.length >> 1] ?? -100;
};

/** The runs of `true` in `on` as times, with short gaps closed and what is still shorter than a click dropped. */
const runsOf = (on: readonly boolean[], step: number): Span[] => {
  const runs: Span[] = [];
  on.forEach((value, index) => {
    if (!value) return;
    const from = index * step;
    const last = runs.at(-1);
    if (last && from - last[1] <= JOIN) last[1] = from + step;
    else runs.push([from, from + step]);
  });
  return runs.filter(([from, to]) => to - from > CLICK);
};

/**
 * Where something is heard that must stay, from each frame's chance of speech and its loudness: the speech, and any
 * sound about as loud as it. Empty when nobody speaks: then there is no telling a pause from the video itself.
 */
export function speechSpans(
  chances: ArrayLike<number>,
  loudness: ArrayLike<number>,
  /** How long a frame is, in seconds. */
  step: number,
): Span[] {
  let speaking = false;
  const spoken = Array.from({ length: chances.length }, (_, index) => {
    speaking = chances[index]! >= (speaking ? GOES_ON : STARTS);
    return speaking;
  });
  const spokenLoudness = spoken.flatMap((value, index) =>
    value ? [loudness[index]!] : [],
  );
  if (spokenLoudness.length * step < LEAST_SPOKEN) return [];
  const loud = median(spokenLoudness) - LOUD_WITHIN;
  return runsOf(
    spoken.map((value, index) => value || loudness[index]! >= loud),
    step,
  );
}
