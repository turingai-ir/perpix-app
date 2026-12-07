/** A frame shown this much later than its time (seconds) counts as late. A guess until measured on phones. */
const LATE_SECONDS = 0.05;
/** The share of late frames in a window that asks for a smaller size. A guess until measured on phones. */
const LATE_SHARE = 0.2;
const WINDOW = 60;

/**
 * Watches how late the frames come while a video plays. When too many of a window are late, decoding at a
 * smaller size is the way to keep the sound and the picture together.
 */
export class FrameGovernor {
  private seen = 0;
  private late = 0;

  /** `lateness`: the time shown minus the frame's own time, in seconds. */
  record(lateness: number): "hold" | "downscale" {
    this.seen++;
    if (lateness > LATE_SECONDS) this.late++;
    if (this.seen < WINDOW) return "hold";
    const verdict = this.late / this.seen > LATE_SHARE ? "downscale" : "hold";
    this.seen = 0;
    this.late = 0;
    return verdict;
  }
}
