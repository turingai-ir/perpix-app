/** A decoded frame and when it starts, in seconds into the video. */
export interface TimedFrame {
  canvas: CanvasImageSource;
  timestamp: number;
}

/**
 * One video's frames in order. The editor's preview and an export both walk a video forward, taking the frame
 * that is due; this is that walk, kept in one place.
 */
export class FrameCursor<Frame extends TimedFrame = TimedFrame> {
  private current: Frame | null = null;
  private next: Frame | null = null;
  private done = false;

  constructor(private readonly frames: AsyncGenerator<Frame, void, unknown>) {}

  /** The newest frame due at `time`, or null when nothing new is due since the last call. */
  async advance(time: number): Promise<Frame | null> {
    let shown: Frame | null = null;
    while (!this.done) {
      if (!this.next) {
        const result = await this.frames.next();
        if (result.done) {
          this.done = true;
          break;
        }
        this.next = result.value;
      }
      // Frames run ahead of the clock: one that is not due yet waits for a later call.
      if (this.next.timestamp > time) break;
      shown = this.next;
      this.next = null;
    }
    if (shown) this.current = shown;
    return shown;
  }

  /** What is on screen at `time`: the last frame that started by then, or the first one if none has yet. */
  async at(time: number): Promise<CanvasImageSource | null> {
    await this.advance(time);
    return (this.current ?? this.next)?.canvas ?? null;
  }

  close() {
    void this.frames.return();
  }
}
