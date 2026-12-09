/**
 * Puts the sound back in step with what went in: the first `delay` samples that come out are dropped, and nothing
 * past `total` is kept, so what comes out is exactly as long as what went in.
 */
export class DelayTrimmer {
  private skipped = 0;
  private kept = 0;

  constructor(
    private readonly total: number,
    private readonly delay: number,
  ) {}

  /** The part of `chunk` (what came out, in order) that belongs to the sound; empty once all of it is kept. */
  trim(chunk: Float32Array): Float32Array {
    const drop = Math.min(chunk.length, this.delay - this.skipped);
    this.skipped += drop;
    const rest = chunk.subarray(drop);
    const keep = Math.min(rest.length, this.total - this.kept);
    this.kept += keep;
    return rest.subarray(0, keep);
  }
}
