import type { PreviewSession } from "./preview-session";

type Make = (onError: () => void) => PreviewSession;

/**
 * Plays through `primary` and, the first time it reports an error, swaps it for `fallback` and repeats the last
 * thing it was asked to do. Only when the fallback fails too is the error passed on.
 */
export class FallbackVideoSession implements PreviewSession {
  private current: PreviewSession;
  private usingFallback = false;
  private disposed = false;
  private last:
    | { kind: "seek"; time: number }
    | { kind: "play"; time: number; rate?: number; from?: number }
    | null = null;

  constructor(
    primary: Make,
    private readonly fallback: Make,
    private readonly onError: () => void,
  ) {
    this.current = primary(() => this.swap());
  }

  private swap() {
    if (this.disposed) return;
    if (this.usingFallback) {
      this.onError();
      return;
    }
    this.usingFallback = true;
    this.current.dispose();
    this.current = this.fallback(() => this.onError());
    const { last } = this;
    if (!last) return;
    if (last.kind === "play") {
      void this.current.play(last.time, last.rate, last.from);
    } else void this.current.seek(last.time);
  }

  seek(time: number) {
    this.last = { kind: "seek", time };
    return this.current.seek(time);
  }

  play(time: number, rate?: number, from?: number) {
    this.last = { kind: "play", time, rate, from };
    return this.current.play(time, rate, from);
  }

  release() {
    this.current.release();
  }

  dispose() {
    this.disposed = true;
    this.current.dispose();
  }
}
