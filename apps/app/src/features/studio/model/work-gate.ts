/**
 * Lets background work go on or holds it where it is. Work that cannot be paused itself (a conversion, say) is
 * held by making it wait at each step for the gate to be open.
 */
export class WorkGate {
  private paused = false;
  private waiting: Array<() => void> = [];

  get isPaused() {
    return this.paused;
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
    const waiting = this.waiting;
    this.waiting = [];
    waiting.forEach((go) => go());
  }

  /** Resolves at once while open, otherwise when resumed. */
  wait(): Promise<void> {
    if (!this.paused) return Promise.resolve();
    return new Promise((resolve) => this.waiting.push(resolve));
  }
}
