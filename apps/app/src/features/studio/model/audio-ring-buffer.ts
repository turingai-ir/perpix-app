/**
 * Lock-free-friendly, zero-allocation stereo circular buffer for audio PCM frames.
 * Used on the audio worklet side (and tested standalone) so real-time audio rendering never allocates.
 */
export class AudioRingBuffer {
  readonly capacity: number;
  private readonly left: Float32Array;
  private readonly right: Float32Array;
  private readIndex = 0;
  private writeIndex = 0;
  private count = 0;

  constructor(capacity: number) {
    this.capacity = Math.max(1, Math.floor(capacity));
    this.left = new Float32Array(this.capacity);
    this.right = new Float32Array(this.capacity);
  }

  get available(): number {
    return this.count;
  }

  get free(): number {
    return this.capacity - this.count;
  }

  clear() {
    this.readIndex = 0;
    this.writeIndex = 0;
    this.count = 0;
  }

  /** Writes as many frames as fit without overflowing; returns the number of frames written. */
  write(srcLeft: Float32Array, srcRight: Float32Array): number {
    const frames = Math.min(srcLeft.length, srcRight.length, this.free);
    if (frames <= 0) return 0;
    const first = Math.min(frames, this.capacity - this.writeIndex);
    this.left.set(srcLeft.subarray(0, first), this.writeIndex);
    this.right.set(srcRight.subarray(0, first), this.writeIndex);
    const rest = frames - first;
    if (rest > 0) {
      this.left.set(srcLeft.subarray(first, frames), 0);
      this.right.set(srcRight.subarray(first, frames), 0);
    }
    this.writeIndex = (this.writeIndex + frames) % this.capacity;
    this.count += frames;
    return frames;
  }

  /**
   * Copies up to `outLeft.length` frames into `outLeft`/`outRight`, filling any missing tail with silence.
   * Returns how many frames came from the buffer (0 means complete underrun).
   */
  read(outLeft: Float32Array, outRight: Float32Array): number {
    const requested = Math.min(outLeft.length, outRight.length);
    const taken = Math.min(requested, this.count);
    if (taken > 0) {
      const first = Math.min(taken, this.capacity - this.readIndex);
      outLeft.set(
        this.left.subarray(this.readIndex, this.readIndex + first),
        0,
      );
      outRight.set(
        this.right.subarray(this.readIndex, this.readIndex + first),
        0,
      );
      const rest = taken - first;
      if (rest > 0) {
        outLeft.set(this.left.subarray(0, rest), first);
        outRight.set(this.right.subarray(0, rest), first);
      }
      this.readIndex = (this.readIndex + taken) % this.capacity;
      this.count -= taken;
    }
    if (taken < requested) {
      outLeft.fill(0, taken, requested);
      outRight.fill(0, taken, requested);
    }
    return taken;
  }
}
