/** The browser's own count of a video element's frames (`getVideoPlaybackQuality`). */
export interface FrameQuality {
  dropped: number;
  total: number;
}

export interface SyncWindow {
  /** The average distance of the picture from the clock over the window, in seconds, whichever side. */
  drift: number;
  /** The share of frames the browser dropped in the window, or null when it does not count them. */
  dropShare: number | null;
}

/** Sums up how well a played video kept with the clock, one window at a time. */
export class SyncMeter {
  private startedAt: number | null = null;
  private first: FrameQuality | null = null;
  private total = 0;
  private count = 0;

  constructor(private readonly windowMs = 2000) {}

  /** Takes one reading; returns the window's summary when the window is full, otherwise null. */
  sample(
    drift: number,
    now: number,
    quality: FrameQuality | null,
  ): SyncWindow | null {
    if (this.startedAt === null) {
      this.startedAt = now;
      this.first = quality;
    }
    this.total += Math.abs(drift);
    this.count++;
    if (now - this.startedAt < this.windowMs) return null;
    const frames = quality && this.first ? quality.total - this.first.total : 0;
    const window: SyncWindow = {
      drift: Math.round((this.total / this.count) * 1000) / 1000,
      dropShare:
        quality && this.first && frames > 0
          ? (quality.dropped - this.first.dropped) / frames
          : null,
    };
    this.startedAt = now;
    this.first = quality;
    this.total = 0;
    this.count = 0;
    return window;
  }

  reset() {
    this.startedAt = null;
    this.first = null;
    this.total = 0;
    this.count = 0;
  }
}
