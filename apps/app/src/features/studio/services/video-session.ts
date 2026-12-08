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
  private seekId = 0;
  private disposed = false;
  private failed = false;
  private readonly recovery = new DecodeRecovery();
  private readonly governor = new FrameGovernor();
  private maxSide = Math.min(PREVIEW_MAX_SIDE, deviceTier().maxSide);
  private readonly input;

  constructor(
    file: Blob,
    private readonly target: HTMLCanvasElement | OffscreenCanvas,
    private readonly onFrame: () => void,
    /** The browser could not decode the video after all (an HEVC file on a device without HEVC, say). */
    private readonly onError: () => void = () => {},
    private readonly onEvent: (event: PlaybackEvent) => void = () => {},
  ) {
    this.input = openVideo(file);
  }

  /** A decoder can say it supports a file and still fail on it; that is reported once and the session stops. */
  private fail() {
    if (this.failed || this.disposed) return;
    this.failed = true;
    this.onEvent({ type: "failed" });
    this.stopFrames();
    this.onError();
  }

  private async ensureSink(): Promise<CanvasSink | null> {
    if (this.sink) return this.sink;
    const track = await this.input.getPrimaryVideoTrack();
    if (!track || this.disposed) return null;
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
    await this.run(() => this.seekTo(time));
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
    this.seekId++;
    try {
      await step();
      this.recovery.succeeded();
    } catch {
      this.recovery.failed();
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
    await this.run(() => this.follow(time));
  }

  private async follow(time: number) {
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
    this.seekId++;
  }

  private stopFrames() {
    this.cursor?.close();
    this.cursor = null;
  }

  dispose() {
    this.disposed = true;
    this.stopFrames();
    this.input.dispose();
  }
}
