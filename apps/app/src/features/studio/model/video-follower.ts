/** Where a video element is, as the follower needs it. */
export interface VideoPosition {
  /** Seconds into the video. */
  time: number;
  seeking: boolean;
}

/** What to do with the video element on this tick. */
export type FollowStep =
  /** The clock stands still (the sound has not started, or stalled): the video waits, paused, where it is. */
  | { kind: "hold" }
  /** A seek is running: nothing is touched until it lands. */
  | { kind: "wait" }
  /** Play, at this speed, to close a small gap without a seek. */
  | { kind: "play"; rate: number }
  /** Too far off for the speed to close: jump to `to`, already ahead of the clock by what a seek takes. */
  | { kind: "seek"; to: number };

/** How long the clock may stand still before the video is held: a sound clock moves in steps of a few ms. */
const FROZEN_MS = 150;
/** From this far off the clock a seek is made; below it the speed closes the gap. */
const SEEK_DRIFT = 1;
/** After a seek lands, the next one waits this long: the speed works meanwhile, so seeks never chain. */
const SEEK_GAP_MS = 1000;
/** This far before the part being played, the video shows what is left out before it, in seconds. */
const BEFORE_CUT = 0.05;
/** A gap is closed over about this many seconds. */
const CATCH_UP_SECONDS = 2;
const MIN_RATE = 0.8;
const MAX_RATE = 1.25;
/** Speeds are kept to these steps, so the element is not given a new speed on every tick. */
const RATE_STEP = 0.05;
/** The first guess of how long a seek takes, in seconds, before one is measured on this device. */
const FIRST_SEEK_LATENCY = 0.25;
const MAX_SEEK_LATENCY = 1.5;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/**
 * Keeps a playing video element with the editor's clock (the sound's). A small gap is closed by playing a little
 * faster or slower; only a large one is jumped, ahead of the clock by what a seek takes here. A seek on a phone
 * takes long enough that one aimed at "now" always lands behind, and the next one behind again: the picture
 * stood still while the sound played on. `now` is wall time in milliseconds.
 */
export class VideoFollower {
  private lastClock: number | null = null;
  private clockMovedAt = 0;
  private seekStartedAt: number | null = null;
  private seekDoneAt: number | null = null;
  private latency = FIRST_SEEK_LATENCY;

  /** How long a seek is taken to last on this device, in seconds. */
  get seekLatency() {
    return this.latency;
  }

  /**
   * `from` is where the part being played starts in the video, when something is left out before it. That must not
   * be seen, so a video still before it jumps, however short the way is and even right after another jump.
   */
  next(clock: number, video: VideoPosition, now: number, from = 0): FollowStep {
    if (clock !== this.lastClock) {
      this.lastClock = clock;
      this.clockMovedAt = now;
    } else if (now - this.clockMovedAt >= FROZEN_MS) {
      return { kind: "hold" };
    }
    if (video.seeking) return { kind: "wait" };
    const drift = video.time - clock;
    const leftOut = clock >= from && video.time < from - BEFORE_CUT;
    const canSeek =
      this.seekStartedAt === null &&
      (leftOut ||
        this.seekDoneAt === null ||
        now - this.seekDoneAt >= SEEK_GAP_MS);
    if ((leftOut || Math.abs(drift) >= SEEK_DRIFT) && canSeek) {
      this.seekStartedAt = now;
      return { kind: "seek", to: Math.max(0, clock + this.latency) };
    }
    const rate = clamp(1 - drift / CATCH_UP_SECONDS, MIN_RATE, MAX_RATE);
    return {
      kind: "play",
      rate: Math.round(Math.round(rate / RATE_STEP) * RATE_STEP * 100) / 100,
    };
  }

  /** The seek asked for last has landed, at wall time `now`. */
  seekDone(now: number) {
    if (this.seekStartedAt === null) return;
    const took = (now - this.seekStartedAt) / 1000;
    this.latency = clamp((this.latency + took) / 2, 0.05, MAX_SEEK_LATENCY);
    this.seekStartedAt = null;
    this.seekDoneAt = now;
  }

  /** Playing starts again: the clock and seek history of the last run do not carry over. What a seek takes does. */
  reset() {
    this.lastClock = null;
    this.clockMovedAt = 0;
    this.seekStartedAt = null;
    this.seekDoneAt = null;
  }
}
