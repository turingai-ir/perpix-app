import { useEffect, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";

type Listener = () => void;

/**
 * The time the design is at, and whether it is playing: a paused gsap timeline as long as the design, so gsap's
 * ticker moves it and smooths the gap of a tab that was in the background. It is kept out of React state on
 * purpose: while playing the time changes every frame, and the canvas and the timeline follow it by changing their
 * Konva nodes directly, so the editor is not rendered sixty times a second. Only what shows the time as text asks
 * React to render, and only when the tenth of a second changes.
 */
export class Playhead {
  private readonly onTime = new Set<(time: number) => void>();
  private readonly onState = new Set<Listener>();
  private readonly timeline = gsap.timeline({
    paused: true,
    onUpdate: () => this.onTime.forEach((listener) => listener(this.time)),
    onComplete: () => this.pause(),
  });

  constructor(duration: number) {
    this.setDuration(duration);
  }

  get time() {
    return this.timeline.time();
  }

  get playing() {
    return !this.timeline.paused();
  }

  /** Moves to `time`; gsap keeps it within the design. */
  seek = (time: number) => {
    this.timeline.time(time, true);
    this.onTime.forEach((listener) => listener(this.time));
  };

  play = () => {
    if (this.playing) return;
    // Playing from the end starts over.
    if (this.time >= this.timeline.duration()) this.seek(0);
    this.timeline.play();
    this.onState.forEach((listener) => listener());
  };

  pause = () => {
    if (!this.playing) return;
    this.timeline.pause();
    this.onState.forEach((listener) => listener());
  };

  toggle = () => (this.playing ? this.pause() : this.play());

  /** The design got longer or shorter: an empty tween is what gives the timeline its length. */
  setDuration(duration: number) {
    const time = this.time;
    this.timeline.clear().to({}, { duration }, 0);
    this.seek(Math.min(time, duration));
  }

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
    this.timeline.kill();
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
