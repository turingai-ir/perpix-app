/**
 * What to do when decoding throws. A phone takes decoders away from a page in the background, so the first
 * failure is met by building the decoder again; only a failure straight after that is the file's own, and the
 * video is then given up on.
 */
export class DecodeRecovery {
  private retried = false;
  private gaveUp = false;

  failed(): "retry" | "give-up" {
    if (this.gaveUp || this.retried) {
      this.gaveUp = true;
      return "give-up";
    }
    this.retried = true;
    return "retry";
  }

  succeeded() {
    if (!this.gaveUp) this.retried = false;
  }
}
