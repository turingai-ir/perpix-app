import { mediaAfter, playedUntil, type Span } from "./skips";
import { roundTime, type Timing } from "./timeline";

/**
 * A new timing for a clip that plays a stretch of something longer (a video, the words of one), which starts
 * `offset` seconds in. Trimming its start moves that moment, so what is on screen at a given time stays the
 * same. An edge cannot be pulled past the first or last moment of `mediaDuration`: what is dragged beyond them
 * carries the whole clip along instead.
 */
export const retimeWithOffset = <
  T extends Timing & { offset: number; skips?: Span[] },
>(
  object: T,
  timing: Timing,
  mediaDuration: number,
): T => {
  const { skips } = object;
  if (!skips?.length) return retimeStraight(object, timing, mediaDuration);
  // What is left out is not there to be trimmed: the clip is timed by what is played of the file, then put back.
  const played = playedUntil(skips, object.offset);
  const next = retimeStraight(
    { ...object, offset: played },
    timing,
    playedUntil(skips, mediaDuration),
  );
  const trimmed = next.offset - roundTime(played);
  return {
    ...next,
    offset:
      Math.abs(trimmed) < 0.05
        ? object.offset
        : mediaAfter(skips, Math.max(0, played + trimmed)),
  };
};

const retimeStraight = <T extends Timing & { offset: number }>(
  object: T,
  timing: Timing,
  mediaDuration: number,
): T => {
  const end = object.start + object.duration;
  const nextEnd = timing.start + timing.duration;
  const room = mediaDuration - object.offset;
  let next: Pick<T, "offset" | "start" | "duration">;
  if (nextEnd === end && timing.start !== object.start) {
    const offset = object.offset + timing.start - object.start;
    next =
      offset >= 0
        ? { offset, start: timing.start, duration: timing.duration }
        : {
            offset: 0,
            start: timing.start,
            duration: object.duration + object.offset,
          };
  } else if (
    timing.start === object.start &&
    nextEnd !== end &&
    timing.duration > room
  ) {
    next = { offset: object.offset, start: nextEnd - room, duration: room };
  } else {
    next = {
      offset: object.offset,
      start: timing.start,
      duration: Math.min(timing.duration, room),
    };
  }
  return {
    ...object,
    offset: roundTime(next.offset),
    start: roundTime(Math.max(0, next.start)),
    duration: roundTime(Math.max(0.1, next.duration)),
  };
};
