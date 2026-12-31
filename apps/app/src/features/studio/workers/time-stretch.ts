/**
 * Streaming stereo-linked WSOLA / TDStretch time-stretcher (SoundTouch-style parameters).
 * Changes clip tempo while preserving natural voice pitch and speech formants.
 *
 * Key differences from short-window Hann OLA:
 * - Adaptive 64–95 ms sequence frames (~16 splices/s instead of 67 splices/s -> no metallic buzz).
 * - Short 12 ms raised-cosine crossfade strictly at the splice seam (untouched speech body -> crisp consonants).
 * - ±14 ms coarse-to-fine NCC search covering 2–3 pitch periods for deep male voices, ~15× faster.
 * - Pre-resampled integer-indexed buffer with zero per-sample interpolation in the hot loop.
 */
export class WsolaStretcher {
  private readonly seqLen: number;
  private readonly overlapLen: number;
  private readonly hopOut: number;
  private readonly searchRadius: number;
  private readonly fadeIn: Float32Array;
  private readonly fadeOut: Float32Array;
  private readonly prevTailL: Float32Array;
  private readonly prevTailR: Float32Array;
  private readonly prevTailMono: Float32Array;
  private readonly refWin: Float32Array;
  private readonly outL: Float32Array;
  private readonly outR: Float32Array;

  /** Resampled source buffers at `outRate`, read using integer indices from `head`. */
  private inL: Float32Array = new Float32Array(0);
  private inR: Float32Array = new Float32Array(0);
  private inLen = 0;
  private head = 0;
  private skipFrac = 0;

  /** Fractional cursor for linear input resampling when `inRate !== outRate`. */
  private readonly resampleStep: number;
  private resamplePos = 0;
  private prevResL = 0;
  private prevResR = 0;
  private hasResSample = false;

  /** Number of synthesized samples waiting in `outL`/`outR` starting at `outHead`. */
  private outLen = 0;
  private outHead = 0;
  private started = false;
  private readonly speed: number;

  constructor(speed: number, inRate: number, outRate: number) {
    this.speed = speed;
    this.resampleStep = inRate / outRate;

    // Adaptive sequence length matching SoundTouch speech defaults (longer when slowed, shorter when sped up).
    const sequenceMs = Math.max(40, Math.min(110, 82 - (speed - 1) * 18));
    const overlapMs = 12;
    const seekMs = 28;

    this.overlapLen = Math.max(64, Math.round((outRate * overlapMs) / 1000) & ~1);
    const rawSeq = Math.max(
      this.overlapLen * 3,
      Math.round((outRate * sequenceMs) / 1000),
    );
    this.seqLen = rawSeq;
    this.hopOut = this.seqLen - this.overlapLen;
    this.searchRadius = Math.max(32, Math.round((outRate * seekMs) / 2000));

    this.fadeIn = new Float32Array(this.overlapLen);
    this.fadeOut = new Float32Array(this.overlapLen);
    this.refWin = new Float32Array(this.overlapLen);
    for (let i = 0; i < this.overlapLen; i++) {
      // Raised-cosine crossfade: exact unity sum and zero slope at both seam edges.
      const w = 0.5 * (1 - Math.cos((Math.PI * i) / (this.overlapLen - 1)));
      this.fadeIn[i] = w;
      this.fadeOut[i] = 1 - w;
      // Mild parabolic weighting favors matching the center of the overlap seam.
      this.refWin[i] = Math.sin((Math.PI * (i + 0.5)) / this.overlapLen);
    }

    this.prevTailL = new Float32Array(this.overlapLen);
    this.prevTailR = new Float32Array(this.overlapLen);
    this.prevTailMono = new Float32Array(this.overlapLen);
    this.outL = new Float32Array(this.hopOut);
    this.outR = new Float32Array(this.hopOut);
  }

  private appendResampled(left: Float32Array, right: Float32Array): void {
    const add = left.length;
    if (add === 0) return;
    if (this.inLen + add > this.inL.length) {
      // Compact already-consumed prefix when it is large enough to matter.
      if (this.head >= 16_384 && this.head >= this.inLen / 2) {
        const remain = this.inLen - this.head;
        this.inL.copyWithin(0, this.head, this.inLen);
        this.inR.copyWithin(0, this.head, this.inLen);
        this.inLen = remain;
        this.head = 0;
      }
      if (this.inLen + add > this.inL.length) {
        const nextCap = Math.max(this.inLen + add, this.inL.length * 2, 16_384);
        const nl = new Float32Array(nextCap);
        nl.set(this.inL.subarray(this.head, this.inLen));
        const nr = new Float32Array(nextCap);
        nr.set(this.inR.subarray(this.head, this.inLen));
        this.inL = nl;
        this.inR = nr;
        this.inLen -= this.head;
        this.head = 0;
      }
    }
    this.inL.set(left, this.inLen);
    this.inR.set(right, this.inLen);
    this.inLen += add;
  }

  /** Appends decoded source PCM at `inRate` (fast zero-copy path when `inRate === outRate`). */
  pushInput(left: Float32Array, right: Float32Array): void {
    if (left.length === 0) return;
    if (Math.abs(this.resampleStep - 1) < 1e-6) {
      this.appendResampled(left, right);
      return;
    }
    const est = Math.ceil((left.length + 2) / this.resampleStep);
    const outL = new Float32Array(est);
    const outR = new Float32Array(est);
    let written = 0;
    if (!this.hasResSample) {
      this.prevResL = left[0]!;
      this.prevResR = right[0]!;
      this.hasResSample = true;
    }
    let pos = this.resamplePos;
    while (pos < left.length) {
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const l0 = idx < 0 ? this.prevResL : left[idx]!;
      const r0 = idx < 0 ? this.prevResR : right[idx]!;
      const next = idx + 1;
      if (next >= left.length) break;
      const l1 = left[next]!;
      const r1 = right[next]!;
      outL[written] = l0 + (l1 - l0) * frac;
      outR[written] = r0 + (r1 - r0) * frac;
      written += 1;
      pos += this.resampleStep;
    }
    this.resamplePos = pos - left.length;
    this.prevResL = left[left.length - 1]!;
    this.prevResR = right[right.length - 1]!;
    if (written > 0) {
      this.appendResampled(outL.subarray(0, written), outR.subarray(0, written));
    }
  }

  /** Normalized cross-correlation with gentle center bias on integer indices. */
  private scoreAt(pos: number, stride: number, refEnergy: number): number {
    const inL = this.inL;
    const inR = this.inR;
    const ref = this.prevTailMono;
    const win = this.refWin;
    let dot = 0;
    let energy = 0;
    for (let i = 0; i < this.overlapLen; i += stride) {
      const s = (inL[pos + i]! + inR[pos + i]!) * 0.5 * win[i]!;
      const r = ref[i]!;
      dot += s * r;
      energy += s * s;
    }
    if (energy < 1e-10 || refEnergy < 1e-10) return -1;
    // Slight penalty for larger offsets avoids erratic jumps even when correlation is negative.
    const dist = (pos - this.head) / this.searchRadius;
    return dot / Math.sqrt(energy * refEnergy) - 0.08 * dist * dist;
  }

  private refEnergy(stride: number): number {
    let sum = 0;
    for (let i = 0; i < this.overlapLen; i += stride) {
      const r = this.prevTailMono[i]!;
      sum += r * r;
    }
    return sum;
  }

  private pickBestOffset(maxPos: number): number {
    const lo = Math.max(0, this.head - this.searchRadius);
    const hi = Math.min(maxPos, this.head + this.searchRadius);
    if (hi <= lo) return Math.max(0, Math.min(maxPos, this.head));

    const refEnergyCoarse = this.refEnergy(4);
    const refEnergyFine = this.refEnergy(2);
    if (refEnergyFine < 1e-10) {
      return Math.max(lo, Math.min(hi, this.head));
    }

    // Coarse pass: offset step 4, inner correlation stride 4.
    let bestPos = this.head;
    let bestScore = -Infinity;
    for (let pos = lo; pos <= hi; pos += 4) {
      const score = this.scoreAt(pos, 4, refEnergyCoarse);
      if (score > bestScore) {
        bestScore = score;
        bestPos = pos;
      }
    }

    // Fine pass: ±4 samples around coarse peak, stride 2.
    const fineLo = Math.max(lo, bestPos - 4);
    const fineHi = Math.min(hi, bestPos + 4);
    for (let pos = fineLo; pos <= fineHi; pos += 1) {
      const score = this.scoreAt(pos, 2, refEnergyFine);
      if (score > bestScore) {
        bestScore = score;
        bestPos = pos;
      }
    }
    return bestPos;
  }

  /** Minimum buffered input samples needed so correlation, crossfade, and the next tempo skip all stay in bounds. */
  private minAvailable(): number {
    return Math.max(
      this.seqLen + this.searchRadius,
      Math.ceil(this.hopOut * this.speed) + this.searchRadius,
    );
  }

  private synthesize(flush: boolean): boolean {
    const available = this.inLen - this.head;
    if (!flush && available < this.minAvailable()) return false;
    if (flush && available <= 0) return false;

    const maxPos = Math.max(0, this.inLen - this.seqLen);
    let chosen: number;
    if (!this.started) {
      chosen = this.head;
    } else if (flush || this.head > maxPos) {
      chosen = Math.max(0, Math.min(this.head, this.inLen - 1));
    } else {
      chosen = this.pickBestOffset(maxPos);
    }

    const count = flush
      ? Math.min(this.hopOut, Math.max(0, this.inLen - chosen))
      : this.hopOut;
    if (count === 0) return false;

    const inL = this.inL;
    const inR = this.inR;
    // Crossfade only over the short `overlapLen` seam; the body stays completely untouched.
    const cross = Math.min(count, this.overlapLen);
    if (!this.started) {
      for (let i = 0; i < count; i++) {
        const idx = chosen + i;
        this.outL[i] = idx < this.inLen ? inL[idx]! : 0;
        this.outR[i] = idx < this.inLen ? inR[idx]! : 0;
      }
    } else {
      for (let i = 0; i < cross; i++) {
        const fi = this.fadeIn[i]!;
        const fo = this.fadeOut[i]!;
        const idx = chosen + i;
        const l = idx < this.inLen ? inL[idx]! : 0;
        const r = idx < this.inLen ? inR[idx]! : 0;
        this.outL[i] = this.prevTailL[i]! * fo + l * fi;
        this.outR[i] = this.prevTailR[i]! * fo + r * fi;
      }
      for (let i = cross; i < count; i++) {
        const idx = chosen + i;
        this.outL[i] = idx < this.inLen ? inL[idx]! : 0;
        this.outR[i] = idx < this.inLen ? inR[idx]! : 0;
      }
    }

    // Save the natural un-windowed continuation for the next frame's overlap seam.
    const tailStart = chosen + count;
    for (let i = 0; i < this.overlapLen; i++) {
      const idx = tailStart + i;
      const l = idx < this.inLen ? inL[idx]! : 0;
      const r = idx < this.inLen ? inR[idx]! : 0;
      this.prevTailL[i] = l;
      this.prevTailR[i] = r;
      this.prevTailMono[i] = (l + r) * 0.5 * this.refWin[i]!;
    }

    this.started = true;
    this.outHead = 0;
    this.outLen = count;

    // Exact fractional accumulator keeps output length locked to `input / speed` with zero drift.
    this.skipFrac += count * this.speed;
    const intSkip = Math.trunc(this.skipFrac);
    this.skipFrac -= intSkip;
    this.head = Math.min(this.inLen, this.head + intSkip);
    return true;
  }

  /** Whether enough input is buffered to synthesize another non-flushed hop. */
  canSynthesize(): boolean {
    if (this.outHead < this.outLen) return true;
    return this.inLen - this.head >= this.minAvailable();
  }

  /** Pulls one ready sample pair into `dstL`/`dstR` at `index`, returning false once exhausted. */
  pullSample(
    dstL: Float32Array,
    dstR: Float32Array,
    index: number,
    flush: boolean,
  ): boolean {
    if (this.outHead >= this.outLen && !this.synthesize(flush)) return false;
    dstL[index] = this.outL[this.outHead]!;
    dstR[index] = this.outR[this.outHead]!;
    this.outHead += 1;
    return true;
  }
}
