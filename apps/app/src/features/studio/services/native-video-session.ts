import type { PlaybackEvent } from "../model/playback-event";
import { SyncMeter, type FrameQuality } from "../model/sync-meter";
import { VideoFollower } from "../model/video-follower";
import type { PreviewSession } from "./preview-session";

/** Playing goes through a `<video>` element unless the page was opened with `?native=0` (to compare, or to debug). */
export const wantsNativePlayback = () =>
  typeof window === "undefined" ||
  new URLSearchParams(window.location.search).get("native") !== "0";

/** How the element is shown: handed over to the screen, and copied onto the canvas only while something reads it. */
export interface ElementDisplay {
  /** Called with the element once it has a picture, and with null when it goes. */
  onElement?: (video: HTMLVideoElement | null) => void;
  /** Whether each frame is still copied onto `target` (by default it is, as nothing else shows the element). */
  copyFrames?: () => boolean;
}

/**
 * One video on the editor's canvas, played by a muted `<video>` element so the browser's own hardware decoder
 * and its frame pacing do the work. The screen shows the element itself (`onElement`); `target` only gets
 * a copy while something reads it, such as the subject masks. The sound is not played from here (the copy it gets has none, and the editor mixes it itself);
 * while playing, the element is kept with the editor's clock by a `VideoFollower`.
 */
export class NativeVideoSession implements PreviewSession {
  private readonly video = document.createElement("video");
  private readonly url: string;
  private readonly follower = new VideoFollower();
  private readonly meter = new SyncMeter();
  private disposed = false;
  private playing = false;
  /** Whether this run of playing has already followed the clock once; a seek after that is a resync. */
  private following = false;
  private frameHandle = 0;
  private seekToken = 0;
  /** The element was handed over to be shown. */
  private shown = false;
  private readonly onElement: (video: HTMLVideoElement | null) => void;
  private readonly copyFrames: () => boolean;

  constructor(
    file: Blob,
    private readonly target: HTMLCanvasElement,
    private readonly onFrame: () => void,
    private readonly onError: () => void = () => {},
    private readonly onEvent: (event: PlaybackEvent) => void = () => {},
    { onElement = () => {}, copyFrames = () => true }: ElementDisplay = {},
  ) {
    this.onElement = onElement;
    this.copyFrames = copyFrames;
    this.url = URL.createObjectURL(file);
    const { video } = this;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.disablePictureInPicture = true;
    video.addEventListener("error", () => this.fail());
    video.addEventListener("waiting", () => {
      if (this.playing && !video.seeking) this.onEvent({ type: "stall" });
    });
    video.src = this.url;
    video.addEventListener(
      "loadeddata",
      () => {
        if (this.disposed) return;
        this.shown = true;
        this.onElement(video);
        this.draw();
      },
      { once: true },
    );
  }

  /** The element cannot play this file: the editor hands it to the frame decoder, which is worth knowing. */
  private fail() {
    if (this.disposed) return;
    this.onEvent({ type: "fallback" });
    this.onError();
  }

  /** A new frame is presented: the screen reads the element itself; the canvas gets a copy only if asked. */
  private draw() {
    if (this.disposed || this.video.videoWidth === 0) return;
    if (!this.shown || this.copyFrames()) this.copy();
    this.onFrame();
  }

  private copy() {
    const { video, target } = this;
    if (video.videoWidth === 0) return;
    if (target.width !== video.videoWidth) target.width = video.videoWidth;
    if (target.height !== video.videoHeight) target.height = video.videoHeight;
    target.getContext("2d")?.drawImage(video, 0, 0);
  }

  private watchFrames() {
    const { video } = this;
    const tick = () => {
      this.frameHandle = 0;
      if (this.disposed || !this.playing) return;
      this.draw();
      this.frameHandle = video.requestVideoFrameCallback(tick);
    };
    if (!this.frameHandle) {
      this.frameHandle = video.requestVideoFrameCallback(tick);
    }
  }

  private stop() {
    this.playing = false;
    this.following = false;
    this.video.pause();
    this.video.playbackRate = 1;
    if (this.frameHandle) this.video.cancelVideoFrameCallback(this.frameHandle);
    this.frameHandle = 0;
  }

  private quality(): FrameQuality | null {
    const quality = this.video.getVideoPlaybackQuality?.();
    return quality
      ? { dropped: quality.droppedVideoFrames, total: quality.totalVideoFrames }
      : null;
  }

  async seek(time: number) {
    if (this.disposed) return;
    if (this.playing) this.stop();
    const { video } = this;
    if (Math.abs(video.currentTime - time) < 0.001 && video.readyState >= 2) {
      this.draw();
      return;
    }
    const token = ++this.seekToken;
    await new Promise<void>((resolve) => {
      video.addEventListener("seeked", () => resolve(), { once: true });
      video.currentTime = time;
    });
    if (token === this.seekToken) this.draw();
  }

  /** Called on every tick of the playhead with the clock's time in the video: one step of following it. */
  async play(time: number, rate = 1) {
    if (this.disposed) return;
    const { video } = this;
    this.seekToken++;
    if (!this.playing) {
      this.playing = true;
      this.follower.reset();
      this.meter.reset();
      this.watchFrames();
    }
    const now = performance.now();
    const step = this.follower.next(
      time,
      { time: video.currentTime, seeking: video.seeking },
      now,
    );
    const first = !this.following;
    this.following = true;
    if (step.kind === "wait") return;
    if (step.kind === "hold") {
      if (!video.paused) video.pause();
      return;
    }
    if (step.kind === "seek") {
      if (!first) this.onEvent({ type: "resync" });
      video.addEventListener(
        "seeked",
        () => this.follower.seekDone(performance.now()),
        { once: true },
      );
      video.currentTime = step.to;
      if (video.playbackRate !== rate) video.playbackRate = rate;
    } else {
      const targetRate = step.rate * rate;
      if (video.playbackRate !== targetRate) video.playbackRate = targetRate;
      const window = this.meter.sample(
        video.currentTime - time,
        now,
        this.quality(),
      );
      if (window) this.onEvent({ type: "sync", ...window });
    }
    if (!video.paused) return;
    await video.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      this.fail();
    });
  }

  release() {
    this.stop();
  }

  dispose() {
    this.disposed = true;
    this.stop();
    if (this.shown) {
      // The canvas shows the last picture until whatever comes next draws its own.
      this.copy();
      this.shown = false;
      this.onElement(null);
    }
    this.video.removeAttribute("src");
    this.video.load();
    URL.revokeObjectURL(this.url);
  }
}
