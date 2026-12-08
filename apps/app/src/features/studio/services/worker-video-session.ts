import { callback, createWorkerPort } from "@/shared/lib/worker";
import type { PlaybackEvent } from "../model/playback-event";
import type { PreviewApi } from "../workers/video-preview.worker";
import type { PreviewSession } from "./preview-session";
import { ledger } from "./resource-ledger";

/**
 * A `VideoSession` that decodes in a Worker, so the main thread only copies the finished frame onto `target`.
 * It has the same calls; the work is the same code, running on the other side.
 */
export class WorkerVideoSession implements PreviewSession {
  private readonly port = createWorkerPort<PreviewApi>(
    new Worker(new URL("../workers/video-preview.worker.ts", import.meta.url), {
      type: "module",
    }),
  );
  private readonly releaseWorker = ledger.open("worker");
  private disposed = false;

  constructor(
    file: Blob,
    private readonly target: HTMLCanvasElement,
    private readonly onFrame: () => void,
    private readonly onError: () => void = () => {},
    onEvent: (event: PlaybackEvent) => void = () => {},
  ) {
    void this.port.api
      .open(
        file,
        callback((bitmap: ImageBitmap) => this.draw(bitmap)),
        callback(() => this.onError()),
        callback(onEvent),
      )
      .catch(() => this.onError());
  }

  private draw(bitmap: ImageBitmap) {
    if (!this.disposed) {
      if (this.target.width !== bitmap.width) this.target.width = bitmap.width;
      if (this.target.height !== bitmap.height) {
        this.target.height = bitmap.height;
      }
      this.target.getContext("2d")?.drawImage(bitmap, 0, 0);
      this.onFrame();
    }
    bitmap.close();
  }

  async seek(time: number) {
    if (!this.disposed) await this.port.api.seek(time);
  }

  async play(time: number) {
    if (!this.disposed) await this.port.api.play(time);
  }

  release() {
    if (!this.disposed) void this.port.api.release();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.port.dispose();
    this.releaseWorker();
  }
}
