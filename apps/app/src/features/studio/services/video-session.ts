import type { MediaFile } from "../storage/media-file";
import { CanvasSink, type WrappedCanvas } from "mediabunny";

import { DecodeRecovery } from "../model/decode-recovery";
import { FrameGovernor } from "../model/frame-governor";
import type { PlaybackEvent } from "../model/playback-event";
import { FrameCursor } from "./frame-cursor";
import { deviceTier } from "./engine-capability";
import { openVideo } from "./media-input";
import type { PreviewSession } from "./preview-session";

/**
 * The longest side a video is decoded at in the editor. The canvas is never shown bigger than the screen, and a
 * phone (iOS above all) runs out of memory for video frames long before a desktop does. An export decodes at
 * full size.
 */
const PREVIEW_MAX_SIDE = 1280;
/** A device that cannot keep up is asked for smaller frames, down to this side. */
const MIN_SIDE = 480;
/** A jump further than this while playing starts the decoder again from there, instead of decoding up to it. */
const MAX_CATCH_UP = 0.5;

/**
 * One video on the editor's canvas: decodes its frames with WebCodecs (through mediabunny) and copies the one
 * for the current moment onto `target`, which the canvas shows. The same decoder serves the editor on every
 * browser, iOS included, without a `<video>` element and its autoplay and inline-playback rules.
 */
export class VideoSession implements PreviewSession {
  private sink: CanvasSink | null = null;
  private cursor: FrameCursor<WrappedCanvas> | null = null;
  private pulling = false;
  private lastTime = -1;
  private drawnTime = -1;
  private seekTarget: number | null = null;
  private seeking = false;
  private seekPromise: Promise<void> | null = null;
  private trackDuration: number | null = null;
  private seekId = 0;
  private disposed = false;
  private failed = false;
  private hasDrawn = false;
  private readonly recovery = new DecodeRecovery();
  private readonly governor = new FrameGovernor();
  private maxSide = Math.min(PREVIEW_MAX_SIDE, deviceTier().maxSide);
  private readonly input;

  constructor(
    file: MediaFile,
    private readonly target: HTMLCanvasElement | OffscreenCanvas,
    private readonly onFrame: () => void,
    /** The browser could not decode the video after all (an HEVC file on a device without HEVC, say). */
    private readonly onError: () => void = () => {},
    private readonly onEvent: (event: PlaybackEvent) => void = () => {},
  ) {
    this.input = openVideo(file);
  }

  /**
   * A decoder can say it supports a file and still fail before drawing any frame; that is reported
   * once and the session stops. If frames were already drawn, the codec is supported and a later
   * decoder hiccup (such as Android reclaiming a hardware decoder) resets the sink instead.
   */
  private fail() {
    if (this.failed || this.disposed) return;
    if (this.hasDrawn) {
      this.release();
      return;
    }
    this.failed = true;
    this.onEvent({ type: "failed" });
    this.stopFrames();
    this.onError();
  }

  private async ensureSink(): Promise<CanvasSink | null> {
    if (this.sink) return this.sink;
    const track = await this.input.getPrimaryVideoTrack();
    if (!track || this.disposed) return null;
    const duration = await track.computeDuration().catch(() => null);
    if (this.disposed) return null;
    this.trackDuration =
      typeof duration === "number" && Number.isFinite(duration) && duration > 0
        ? duration
        : null;
    const scale = Math.min(
      1,
      this.maxSide / Math.max(track.displayWidth, track.displayHeight),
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
    this.hasDrawn = true;
    context.drawImage(
      frame.canvas,
      0,
      0,
      this.target.width,
      this.target.height,
    );
    this.onFrame();
  }

  private clampTime(time: number): number {
    const safe = Math.max(0, time);
    if (this.trackDuration === null) return safe;
    return Math.min(safe, Math.max(0, this.trackDuration - 1e-3));
  }

  /** Shows the frame at `time` (seconds into the video) while the design stands still. The latest call wins. */
  async seek(time: number) {
    this.stopFrames();
    this.seekTarget = time;
    if (this.seeking && this.seekPromise) return this.seekPromise;
    this.seeking = true;
    this.seekPromise = this.run(() => this.drainSeeks()).finally(() => {
      this.seeking = false;
      this.seekPromise = null;
    });
    return this.seekPromise;
  }

  /**
   * Runs one step of decoding. If it throws, the decoder is built again and the step tried once more: a phone
   * takes decoders away from a page in the background, and that is not the file's fault.
   */
  private async run(step: () => Promise<void>) {
    if (this.failed || this.disposed) return;
    try {
      await step();
      this.recovery.succeeded();
      return;
    } catch {
      if (this.disposed || this.recovery.failed() === "give-up") {
        this.fail();
        return;
      }
    }
    this.onEvent({ type: "retry" });
    this.stopFrames();
    this.sink = null;
    this.lastTime = -1;
    this.drawnTime = -1;
    this.seekId++;
    try {
      await step();
      this.recovery.succeeded();
    } catch {
      this.recovery.failed();
      this.fail();
    }
  }

  /** Decodes one seek at a time, always jumping to the latest requested timestamp when the previous decode finishes. */
  private async drainSeeks() {
    while (this.seekTarget !== null && !this.disposed && !this.failed) {
      const target = this.seekTarget;
      this.seekTarget = null;
      if (target === this.drawnTime) continue;
      const id = ++this.seekId;
      try {
        const sink = await this.ensureSink();
        if (!sink || this.disposed) return;
        const clamped = this.clampTime(target);
        let frame = await sink.getCanvas(clamped);
        if (!frame && clamped > 0 && id === this.seekId && !this.disposed) {
          // Near the very end of a file, getCanvas(duration) can miss the last frame; step back slightly.
          frame = await sink.getCanvas(Math.max(0, clamped - 0.05));
        }
        if (this.disposed) return;
        if (frame && id === this.seekId) {
          this.draw(frame);
          this.drawnTime = target;
        }
      } catch (error) {
        if (this.seekTarget === null) this.seekTarget = target;
        throw error;
      }
    }
  }

  /** Follows `time` while the design plays: frames are decoded in order, ahead of when they are shown. */
  async play(time: number) {
    await this.run(() => this.follow(time));
  }

  private async follow(time: number) {
    this.seekTarget = null;
    this.drawnTime = -1;
    const jumped = time < this.lastTime || time - this.lastTime > MAX_CATCH_UP;
    this.lastTime = time;
    if (!this.cursor || jumped) {
      this.stopFrames();
      this.seekId++;
      const sink = await this.ensureSink();
      if (!sink || this.disposed) return;
      this.cursor = new FrameCursor(sink.canvases(time));
    }
    await this.advance(time);
  }

  private async advance(time: number) {
    const cursor = this.cursor;
    if (this.pulling || !cursor) return;
    this.pulling = true;
    try {
      const shown = await cursor.advance(time);
      // A seek or jump that came meanwhile replaced the cursor: its frame is not this one's to show.
      if (shown && cursor === this.cursor) {
        this.draw(shown);
        this.adapt(time - shown.timestamp);
      }
    } finally {
      this.pulling = false;
    }
  }

  /** Playing late over a stretch of frames: the next decoder is built at three quarters of the size. */
  private adapt(lateness: number) {
    const windows = this.governor.windows;
    const verdict = this.governor.record(lateness);
    if (this.governor.windows !== windows) {
      this.onEvent({
        type: "window",
        lateShare: this.governor.lastShare,
        side: this.maxSide,
      });
    }
    if (verdict !== "downscale") return;
    if (this.maxSide <= MIN_SIDE) return;
    this.maxSide = Math.max(MIN_SIDE, Math.round(this.maxSide * 0.75));
    this.onEvent({ type: "downscale", side: this.maxSide });
    this.stopFrames();
    this.sink = null;
  }

  /** Lets go of the decoder while the video is not on screen; the next frame asked for builds it again. */
  release() {
    this.stopFrames();
    this.sink = null;
    this.lastTime = -1;
    this.drawnTime = -1;
    this.seekTarget = null;
    this.seekId++;
  }

  private stopFrames() {
    this.cursor?.close();
    this.cursor = null;
  }

  dispose() {
    this.disposed = true;
    this.seekTarget = null;
    this.stopFrames();
    this.input.dispose();
  }
}
