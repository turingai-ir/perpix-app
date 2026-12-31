import { mediaAfter, playedUntil, type Span } from "./skips";
import { roundTime, type Timing } from "./timeline";

/**
 * A new timing for a clip that plays a stretch of something longer (a video, the words of one), which starts
 * `offset` seconds in. Trimming its start moves that moment, so what is on screen at a given time stays the
 * same. An edge cannot be pulled past the first or last moment of `mediaDuration`: what is dragged beyond them
 * carries the whole clip along instead.
 */
export const retimeWithOffset = <
  T extends Timing & { offset: number; skips?: Span[]; speed?: number },
>(
  object: T,
  timing: Timing,
  mediaDuration: number,
): T => {
  const { skips } = object;
  const speed = object.speed ?? 1;
  if (!skips?.length && speed === 1) {
    return retimeStraight(object, timing, mediaDuration);
  }
  // Convert media time into clip (played / speed) time, retime, then map the offset back.
  const played = playedUntil(skips, object.offset);
  const next = retimeStraight(
    { ...object, offset: played / speed },
    timing,
    playedUntil(skips, mediaDuration) / speed,
  );
  const trimmed = next.offset - roundTime(played / speed);
  return {
    ...next,
    offset:
      Math.abs(trimmed) < 0.05
        ? object.offset
        : mediaAfter(skips, Math.max(0, played + trimmed * speed)),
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
