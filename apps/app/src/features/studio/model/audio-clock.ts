interface Sources {
  /** Where in the design the sound starts, in seconds. */
  startTime: number;
  /** Playback speed multiplier (e.g. 0.75, 1, 1.25). */
  rate?: number;
  /** How long the design waits for the sound to start running before it goes on without it, in milliseconds. */
  graceMs: number;
  /** The audio context's own time, in seconds; it stands still while the context is not running. */
  contextTime: () => number;
  isRunning: () => boolean;
  wallTime: () => number;
}

/**
 * The design's time read from the sound while it plays. A phone can take a moment to let the sound start
 * (iOS resumes its context late, or never); the picture then waits at the start instead of running ahead of a
 * sound that would begin from the start, and once the sound runs the two go on together.
 */
export class AudioClock {
  private anchor: number | null = null;
  private readonly began: number;
  gaveUp = false;

  constructor(private readonly sources: Sources) {
    this.began = sources.wallTime();
  }

  /** The time by the sound, or null when the frame clock should be used. */
  read(): number | null {
    const {
      startTime,
      rate = 1,
      graceMs,
      contextTime,
      isRunning,
      wallTime,
    } = this.sources;
    if (this.gaveUp) return null;
    if (isRunning()) {
      this.anchor ??= contextTime();
      return startTime + (contextTime() - this.anchor) * rate;
    }
    // It ran and stopped (a call, another app): the design pauses and the frame clock has nothing to follow.
    if (this.anchor !== null) return null;
    if (wallTime() - this.began < graceMs) return startTime;
    this.gaveUp = true;
    return null;
  }
}
