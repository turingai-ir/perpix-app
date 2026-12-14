import type { PlaybackEvent } from "../model/playback-event";
import type { PreviewSession } from "./preview-session";

/** How far the picture may be from the clock before it is moved instead of left to catch up by playing. */
const MAX_DRIFT = 0.25;

/** Playing goes through a `<video>` element unless the page was opened with `?native=0` (to compare, or to debug). */
export const wantsNativePlayback = () =>
  typeof window === "undefined" ||
  new URLSearchParams(window.location.search).get("native") !== "0";

/**
 * One video on the editor's canvas, played by a muted `<video>` element so the browser's own hardware decoder
 * and its frame pacing do the work. Each presented frame is copied onto `target`; stopped, a seek draws the
 * exact frame. The sound is not played from here (the copy it gets has none, and the editor mixes it itself).
 */
export class NativeVideoSession implements PreviewSession {
  private readonly video = document.createElement("video");
  private readonly url: string;
  private disposed = false;
  private playing = false;
  private frameHandle = 0;
  private seekToken = 0;

  constructor(
    file: Blob,
    private readonly target: HTMLCanvasElement,
    private readonly onFrame: () => void,
    private readonly onError: () => void = () => {},
    _onEvent: (event: PlaybackEvent) => void = () => {},
  ) {
    this.url = URL.createObjectURL(file);
    const { video } = this;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.disablePictureInPicture = true;
    video.addEventListener("error", () => this.onError());
    video.src = this.url;
    video.addEventListener("loadeddata", () => this.draw(), { once: true });
  }

  private draw() {
    const { video, target } = this;
    if (this.disposed || video.videoWidth === 0) return;
    if (target.width !== video.videoWidth) target.width = video.videoWidth;
    if (target.height !== video.videoHeight) target.height = video.videoHeight;
    target.getContext("2d")?.drawImage(video, 0, 0);
    this.onFrame();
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
    this.video.pause();
    if (this.frameHandle) this.video.cancelVideoFrameCallback(this.frameHandle);
    this.frameHandle = 0;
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

  async play(time: number) {
    if (this.disposed) return;
    const { video } = this;
    this.seekToken++;
    // Called on every tick of the playhead: leave a video that is in step or still seeking alone.
    const inStep = Math.abs(video.currentTime - time) < MAX_DRIFT;
    if (this.playing && (video.seeking || (inStep && !video.paused))) return;
    if (Math.abs(video.currentTime - time) > 0.05) {
      video.currentTime = time;
    }
    this.playing = true;
    this.watchFrames();
    await video.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      this.onError();
    });
  }

  release() {
    this.stop();
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.video.removeAttribute("src");
    this.video.load();
    URL.revokeObjectURL(this.url);
  }
}
