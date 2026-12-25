import type { DesignObject } from "../objects/registry";
import type { VideoObject } from "../objects/video/video-model";
import type { DesignDocument } from "./document";
import {
  clipMediaAt,
  clipMediaEnd,
  clipTimeOf,
  playedUntil,
  type Span,
} from "./skips";
import {
  MAX_DURATION,
  MIN_DURATION,
  TIME_STEP,
  endOf,
  fitClip,
  roundTime,
} from "./timeline";

export const PAUSE_LEVELS = ["calm", "normal", "fast"] as const;
export type PauseLevel = (typeof PAUSE_LEVELS)[number];

/**
 * How a level cuts, in seconds: a silence shorter than `shortest` is a breath and stays, and of a longer one `lead`
 * stays before the next words and `tail` after the last ones, so no sound is clipped.
 */
const LEVELS: Record<
  PauseLevel,
  { shortest: number; lead: number; tail: number }
> = {
  calm: { shortest: 1, lead: 0.2, tail: 0.3 },
  normal: { shortest: 0.6, lead: 0.12, tail: 0.2 },
  fast: { shortest: 0.35, lead: 0.06, tail: 0.12 },
};

/** A cut that saves less than this is only a jump in the picture. */
const WORTH = 0.12;
/** How close two times are to count as the same: half of the timeline's step. */
const SAME = 0.05;

/** The silences between `speech` in the part of a file from `from` to `to`, as what is left out of it. */
export function pausesBetween(
  speech: readonly Span[],
  from: number,
  to: number,
  level: PauseLevel,
): Span[] {
  const { shortest, lead, tail } = LEVELS[level];
  const heard = speech.filter(([start, end]) => end > from && start < to);
  if (heard.length === 0) return [];
  const pauses: Span[] = [];
  let silentFrom = from;
  const add = (
    silentTo: number,
    atEdge: { start?: boolean; end?: boolean },
  ) => {
    if (silentTo - silentFrom < shortest) return;
    const cutFrom = atEdge.start ? silentFrom : silentFrom + tail;
    const cutTo = atEdge.end ? silentTo : silentTo - lead;
    if (cutTo - cutFrom >= WORTH) pauses.push([cutFrom, cutTo]);
  };
  heard.forEach(([start, end], index) => {
    add(start, { start: index === 0 });
    silentFrom = Math.max(silentFrom, end);
  });
  add(to, { end: true });
  return pauses.map(([start, end]) => [
    Math.round(start * 1000) / 1000,
    Math.round(end * 1000) / 1000,
  ]);
}

/** The video with `skips` left out of the part of its file it covers; with none, that part whole again. */
export function withSkips(video: VideoObject, skips: Span[]): VideoObject {
  const end = Math.min(clipMediaEnd(video), video.mediaDuration);
  const played = playedUntil(skips, end) - playedUntil(skips, video.offset);
  // Down to a tenth: a longer clip would show the first moment of what is left out after it.
  const duration = Math.floor(played / TIME_STEP + 1e-6) * TIME_STEP;
  return {
    ...video,
    skips: skips.length > 0 ? skips : undefined,
    duration: Math.max(TIME_STEP, roundTime(duration)),
  };
}

/** What a level would do to a video: what it leaves out, and how much shorter that makes the clip. */
export function planPauses(
  video: VideoObject,
  speech: readonly Span[],
  level: PauseLevel,
) {
  const end = Math.min(clipMediaEnd(video), video.mediaDuration);
  const skips = pausesBetween(speech, video.offset, end, level);
  const whole = withSkips(video, []);
  const cut = withSkips(video, skips);
  return {
    level,
    skips,
    before: whole.duration,
    after: cut.duration,
    /** Whether the video is cut this way already. */
    applied:
      skips.length > 0 && JSON.stringify(skips) === JSON.stringify(video.skips),
  };
}
export type PausePlan = ReturnType<typeof planPauses>;

/**
 * Puts `next`, the same video with other `skips`, in its place. What starts after the video moves up with its end,
 * and a text or an icon over it stays with the words it was put on. One step to undo.
 */
export const applySkips = (next: VideoObject) => (draft: DesignDocument) => {
  const index = draft.objects.findIndex(({ id }) => id === next.id);
  const before = draft.objects[index];
  if (before?.kind !== "video") return;
  const oldStart = before.start;
  const oldEnd = endOf(before);
  const newEnd = endOf(next);
  const old = {
    start: oldStart,
    offset: before.offset,
    skips: before.skips?.map(([from, to]): Span => [from, to]),
  };
  const contentEnd = Math.max(...draft.objects.map(endOf));
  const moved = (time: number) => {
    if (time <= oldStart) return time;
    if (time >= oldEnd - SAME) return time + newEnd - oldEnd;
    return Math.min(newEnd, clipTimeOf(next, clipMediaAt(old, time)));
  };
  const follows = (object: DesignObject) =>
    object.kind === "video"
      ? object.start >= oldEnd - SAME
      : object.start > oldStart;
  for (const object of draft.objects) {
    if (object.id === next.id) continue;
    const end = endOf(object);
    // One that stays to the end of the video, or past it, still does.
    const spans =
      object.kind !== "video" &&
      object.start < oldEnd - SAME &&
      end >= oldEnd - SAME;
    if (follows(object)) object.start = roundTime(moved(object.start));
    if (spans) {
      object.duration = Math.max(
        TIME_STEP,
        roundTime(moved(end) - object.start),
      );
    }
  }
  draft.objects[index] = next;
  const nextEnd = Math.max(...draft.objects.map(endOf));
  // A design that ended where its last clip did keeps ending there.
  const fitted = Math.abs(draft.duration - contentEnd) < SAME;
  draft.duration = roundTime(
    Math.min(
      Math.max(
        MIN_DURATION,
        fitted ? nextEnd : Math.max(draft.duration, nextEnd),
      ),
      MAX_DURATION,
    ),
  );
  for (const object of draft.objects) {
    if (endOf(object) <= draft.duration) continue;
    Object.assign(object, fitClip(object, draft.duration));
  }
};
