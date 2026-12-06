import { CanvasSink, type WrappedCanvas } from "mediabunny";

import { openVideo } from "./media-input";

/**
 * The longest side a video is decoded at in the editor. The canvas is never shown bigger than the screen, and a
 * phone (iOS above all) runs out of memory for video frames long before a desktop does. An export decodes at
 * full size.
 */
const PREVIEW_MAX_SIDE = 1280;
/** A jump further than this while playing starts the decoder again from there, instead of decoding up to it. */
const MAX_CATCH_UP = 1;

type Frames = AsyncGenerator<WrappedCanvas, void, unknown>;

/**
 * One video on the editor's canvas: decodes its frames with WebCodecs (through mediabunny) and copies the one
 * for the current moment onto `target`, which the canvas shows. The same decoder serves the editor on every
 * browser, iOS included, without a `<video>` element and its autoplay and inline-playback rules.
 */
export class VideoSession {
  private sink: CanvasSink | null = null;
  private frames: Frames | null = null;
  private next: WrappedCanvas | null = null;
  private pulling = false;
  private lastTime = -1;
  private seekId = 0;
  private disposed = false;
  private failed = false;
  private readonly input;

  constructor(
    file: Blob,
    private readonly target: HTMLCanvasElement,
    private readonly onFrame: () => void,
    /** The browser could not decode the video after all (an HEVC file on a device without HEVC, say). */
    private readonly onError: () => void = () => {},
  ) {
    this.input = openVideo(file);
  }

  /** A decoder can say it supports a file and still fail on it; that is reported once and the session stops. */
  private fail() {
    if (this.failed || this.disposed) return;
    this.failed = true;
    this.stopFrames();
    this.onError();
  }

  private async ensureSink(): Promise<CanvasSink | null> {
    if (this.sink) return this.sink;
    const track = await this.input.getPrimaryVideoTrack();
    if (!track || this.disposed) return null;
    const scale = Math.min(
      1,
      PREVIEW_MAX_SIDE / Math.max(track.displayWidth, track.displayHeight),
    );
    this.target.width = Math.max(1, Math.round(track.displayWidth * scale));
    this.target.height = Math.max(1, Math.round(track.displayHeight * scale));
    // Two in the pool: the frame on screen and the one decoded after it.
    this.sink = new CanvasSink(track, {
      width: this.target.width,
      height: this.target.height,
      fit: "fill",
      poolSize: 2,
    });
    return this.sink;
  }

  private draw(frame: WrappedCanvas) {
    if (this.disposed) return;
    const context = this.target.getContext("2d");
    if (!context) return;
    context.drawImage(
      frame.canvas,
      0,
      0,
      this.target.width,
      this.target.height,
    );
    this.onFrame();
  }

  /** Shows the frame at `time` (seconds into the video) while the design stands still. The latest call wins. */
  async seek(time: number) {
    if (this.failed) return;
    try {
      await this.seekTo(time);
    } catch {
      this.fail();
    }
  }

  private async seekTo(time: number) {
    this.stopFrames();
    if (time === this.lastTime) return;
    this.lastTime = time;
    const id = ++this.seekId;
    const sink = await this.ensureSink();
    const frame = sink ? await sink.getCanvas(time) : null;
    if (frame && id === this.seekId) this.draw(frame);
  }

  /** Follows `time` while the design plays: frames are decoded in order, ahead of when they are shown. */
  async play(time: number) {
    if (this.failed) return;
    try {
      await this.follow(time);
    } catch {
      this.fail();
    }
  }

  private async follow(time: number) {
    const jumped = time < this.lastTime || time - this.lastTime > MAX_CATCH_UP;
    this.lastTime = time;
    if (!this.frames || jumped) {
      this.stopFrames();
      this.seekId++;
      const sink = await this.ensureSink();
      if (!sink || this.disposed) return;
      this.frames = sink.canvases(time);
      this.next = null;
    }
    await this.advance(time);
  }

  private async advance(time: number) {
    if (this.pulling || !this.frames) return;
    this.pulling = true;
    const frames = this.frames;
    try {
      let shown: WrappedCanvas | null = null;
      for (;;) {
        if (!this.next) {
          const result = await frames.next();
          if (result.done || frames !== this.frames) break;
          this.next = result.value;
        }
        // Frames run ahead of the clock: one that is not due yet waits for a later call.
        if (this.next.timestamp > time) break;
        shown = this.next;
        this.next = null;
      }
      if (shown) this.draw(shown);
    } finally {
      this.pulling = false;
    }
  }

  private stopFrames() {
    void this.frames?.return();
    this.frames = null;
    this.next = null;
  }

  dispose() {
    this.disposed = true;
    this.stopFrames();
    this.input.dispose();
  }
}
