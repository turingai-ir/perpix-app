import { useEffect, useState, useSyncExternalStore } from "react";

type Listener = () => void;

/** From and to a moment of the design, in seconds. */
export interface TimeRange {
  start: number;
  end: number;
}

export const PLAYBACK_RATES = [1, 1.25, 0.75] as const;
export type PlaybackRate = (typeof PLAYBACK_RATES)[number];

/** The most one frame moves the time, in seconds. */
const MAX_STEP = 0.25;

/**
 * The time the design is at, and whether it is playing. It is kept out of React state on purpose: while playing
 * the time changes every frame, and the canvas and the timeline follow it by subscribing and drawing or moving
 * their nodes directly, so the editor is not rendered sixty times a second. Only what shows the time as text asks React to render, and
 * only when the tenth of a second changes.
 */
export class Playhead {
  duration: number;
  private current = 0;
  private running = false;
  private playbackRate: PlaybackRate = 1;
  private frame = 0;
  private last = 0;
  private loop: TimeRange | null = null;
  private readonly onTime = new Set<(time: number) => void>();
  private readonly onState = new Set<Listener>();
  /**
   * Where the time comes from while playing, when something keeps better time than the frame clock: the sound,
   * so picture and sound stay together. When it answers null, the frame clock is used.
   */
  clock: (() => number | null) | null = null;

  constructor(duration: number) {
    this.duration = duration;
  }

  get time() {
    return this.current;
  }

  get playing() {
    return this.running;
  }

  /** Playing one part over and over, without sound: a preview the user did not press play for. */
  get silent() {
    return this.loop !== null;
  }

  get rate(): PlaybackRate {
    return this.playbackRate;
  }

  setRate = (rate: PlaybackRate) => {
    if (this.playbackRate === rate) return;
    this.playbackRate = rate;
    this.onState.forEach((listener) => listener());
  };

  cycleRate = () => {
    const idx = PLAYBACK_RATES.indexOf(this.playbackRate);
    this.setRate(PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length]!);
  };

  /** Moves to `time`, kept within the design. */
  seek = (time: number) => {
    this.current = Math.min(Math.max(time, 0), this.duration);
    this.onTime.forEach((listener) => listener(this.current));
  };

  play = () => {
    if (this.running) return;
    // Playing from the end starts over.
    if (this.current >= this.duration) this.seek(0);
    this.running = true;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
    this.onState.forEach((listener) => listener());
  };

  pause = () => {
    if (!this.running) return;
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.onState.forEach((listener) => listener());
  };

  /** Plays `range` over and over without sound, until `stopLoop`. */
  playLoop = (range: TimeRange) => {
    this.pause();
    this.loop = range;
    this.seek(range.start);
    this.play();
  };

  /** Ends the loop and rests where it is, with what was being shown still in view. */
  stopLoop = () => {
    if (!this.loop) return;
    this.pause();
    this.loop = null;
  };

  toggle = () => (this.running ? this.pause() : this.play());

  /** The design got longer or shorter. */
  setDuration(duration: number) {
    this.duration = duration;
    if (this.current > duration) this.seek(duration);
  }

  private tick = (now: number) => {
    // A tab that was in the background comes back with a long gap; the time does not jump by it.
    const elapsed = Math.min((now - this.last) / 1000, MAX_STEP);
    this.last = now;
    this.seek(this.clock?.() ?? this.current + elapsed * this.playbackRate);
    if (this.loop && this.current >= Math.min(this.loop.end, this.duration)) {
      this.playLoop(this.loop);
    } else if (this.current >= this.duration) this.pause();
    else this.frame = requestAnimationFrame(this.tick);
  };

  /** Calls `listener` with the time whenever it changes. Returns how to stop. */
  subscribe = (listener: (time: number) => void) => {
    this.onTime.add(listener);
    return () => {
      this.onTime.delete(listener);
    };
  };

  subscribeState = (listener: Listener) => {
    this.onState.add(listener);
    return () => {
      this.onState.delete(listener);
    };
  };

  dispose() {
    this.pause();
    this.onTime.clear();
    this.onState.clear();
  }
}

/** One playhead for the editor, for a design of `duration` seconds. */
export function usePlayhead(duration: number): Playhead {
  const [playhead] = useState(() => new Playhead(duration));
  useEffect(() => {
    playhead.setDuration(duration);
  }, [playhead, duration]);
  useEffect(() => () => playhead.dispose(), [playhead]);
  return playhead;
}

/** The time in tenths of a second, so a render happens ten times a second at most. */
export function usePlayheadTenths(playhead: Playhead): number {
  return useSyncExternalStore(
    (listener) => playhead.subscribe(listener),
    () => Math.floor(playhead.time * 10),
  );
}

export function usePlaying(playhead: Playhead): boolean {
  return useSyncExternalStore(playhead.subscribeState, () => playhead.playing);
}

export function usePlaybackRate(playhead: Playhead): PlaybackRate {
  return useSyncExternalStore(playhead.subscribeState, () => playhead.rate);
}
