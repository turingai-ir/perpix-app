import type { Timing } from "./timeline";

/** A stretch of a video, in seconds of its file. */
export type Span = [from: number, to: number];

/** A clip's playback speed presets, applied to preview, captions, audio, and exported video. */
export const CLIP_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
export const MIN_SPEED = 0.5;
export const MAX_SPEED = 2;

export const clampSpeed = (speed: number): number =>
  Math.min(MAX_SPEED, Math.max(MIN_SPEED, speed));

export const speedOf = (clip: Pick<SkippingClip, "speed">): number =>
  clip.speed ?? 1;

/** A clip that plays a stretch of something longer, leaving out what is in `skips`. */
export interface SkippingClip extends Timing {
  /** Where in the file the clip starts, in seconds. */
  offset: number;
  /** What is left out, in the file's time, in order and apart from one another. Absent: nothing is. */
  skips?: Span[];
  /** Playback speed multiplier (0.5 to 2). Absent means 1. */
  speed?: number;
}

type Start = Pick<SkippingClip, "start" | "offset" | "skips" | "speed">;

/** Float sums land a hair off an edge; this close counts as on it. */
const HAIR = 1e-6;
/** A clip's length is kept to a tenth, so it may end this little before what is left out after it. */
const END_SLACK = 0.1;

/** How much is played of a file up to its moment `media`: that moment, less what is left out before it. */
export const playedUntil = (
  skips: readonly Span[] | undefined,
  media: number,
): number => {
  let played = media;
  for (const [from, to] of skips ?? []) {
    if (from >= media) break;
    played -= Math.min(to, media) - from;
  }
  return played;
};

/** The moment of the file reached after playing `played` seconds of it; on a cut, what comes after the cut. */
export const mediaAfter = (
  skips: readonly Span[] | undefined,
  played: number,
): number => {
  let media = played;
  for (const [from, to] of skips ?? []) {
    if (from > media + HAIR) break;
    media += to - from;
  }
  return media;
};

/** The moment of the file a clip shows at design time `time`. */
export const clipMediaAt = (clip: Start, time: number): number => {
  const into = Math.max(0, time - clip.start) * speedOf(clip);
  if (!clip.skips?.length) return clip.offset + into;
  return mediaAfter(clip.skips, playedUntil(clip.skips, clip.offset) + into);
};

/** Where the part of the file that has the moment `media` starts: after the last thing left out before it, or 0. */
export const stretchStart = (
  skips: readonly Span[] | undefined,
  media: number,
): number =>
  Math.max(
    0,
    ...(skips ?? []).filter(([, to]) => to <= media + HAIR).map(([, to]) => to),
  );

/** When in the design a clip shows the file's moment `media`; one that is left out is at its cut. */
export const clipTimeOf = (clip: Start, media: number): number =>
  clip.start +
  (playedUntil(clip.skips, media) - playedUntil(clip.skips, clip.offset)) /
    speedOf(clip);

/** The moment of the file a clip runs to, with what is left out right after its end. */
export const clipMediaEnd = (clip: SkippingClip): number => {
  const { skips } = clip;
  const speed = speedOf(clip);
  if (!skips?.length) return clip.offset + clip.duration * speed;
  const end = clipMediaAt(clip, clip.start + clip.duration);
  const next = skips.find(
    ([from]) => from >= end - HAIR && from <= end + END_SLACK * speed,
  );
  return next ? next[1] : end;
};

/** The spans in order, those that overlap or are closer than `gap` made one. */
export const unionSpans = (spans: readonly Span[], gap = 0): Span[] => {
  const union: Span[] = [];
  for (const [from, to] of [...spans].sort((a, b) => a[0] - b[0])) {
    if (to <= from) continue;
    const last = union.at(-1);
    if (last && from - last[1] <= gap + HAIR) last[1] = Math.max(last[1], to);
    else union.push([from, to]);
  }
  return union;
};

/** The spans without what is inside `hole`. */
export const subtractSpan = (spans: readonly Span[], hole: Span): Span[] =>
  spans.flatMap(([from, to]) => {
    const left: Span[] = [];
    if (from < hole[0]) left.push([from, Math.min(to, hole[0])]);
    if (to > hole[1]) left.push([Math.max(from, hole[1]), to]);
    return left;
  });

/** A piece of a clip with cuts, and which of its edges is one, where the sound is faded so it does not click. */
export type Piece<T> = T & { fadeIn?: boolean; fadeOut?: boolean };

/** The clip as clips that leave nothing out, one after another, for what plays a file straight through (the sound). */
export const straightClips = <T extends SkippingClip>(clip: T): Piece<T>[] => {
  if (!clip.skips?.length) return [clip];
  const speed = speedOf(clip);
  const pieces: Piece<T>[] = [];
  const end = clip.start + clip.duration;
  let start = clip.start;
  while (start < end - HAIR) {
    const offset = clipMediaAt(clip, start);
    const next = clip.skips.find(([from]) => from > offset + HAIR);
    const duration = Math.min(
      end - start,
      next ? (next[0] - offset) / speed : Number.POSITIVE_INFINITY,
    );
    pieces.push({
      ...clip,
      start,
      offset,
      duration,
      skips: undefined,
      fadeIn: pieces.length > 0,
      fadeOut: start + duration < end - HAIR,
    });
    start += duration;
  }
  return pieces;
};
