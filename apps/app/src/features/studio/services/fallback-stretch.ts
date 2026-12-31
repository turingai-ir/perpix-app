import { WsolaStretcher } from "../workers/time-stretch";

const BLOCK_SIZE = 4096;

/**
 * Drains ready stereo PCM from `stretcher` into a single merged chunk so the
 * `AudioBufferSourceNode` fallback can play stretched clips at `playbackRate = 1`
 * without shifting pitch.
 */
export function pullStretchedChunk(
  stretcher: WsolaStretcher,
  flush: boolean,
): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] | null {
  const chunksL: Float32Array<ArrayBuffer>[] = [];
  const chunksR: Float32Array<ArrayBuffer>[] = [];
  let total = 0;

  while (flush || stretcher.canSynthesize()) {
    const outL = new Float32Array(BLOCK_SIZE);
    const outR = new Float32Array(BLOCK_SIZE);
    let written = 0;
    while (
      written < BLOCK_SIZE &&
      (flush || stretcher.canSynthesize()) &&
      stretcher.pullSample(outL, outR, written, flush)
    ) {
      written += 1;
    }
    if (written === 0) break;
    chunksL.push(written < BLOCK_SIZE ? outL.subarray(0, written) : outL);
    chunksR.push(written < BLOCK_SIZE ? outR.subarray(0, written) : outR);
    total += written;
    if (written < BLOCK_SIZE) break;
  }

  if (total === 0) return null;
  if (chunksL.length === 1) return [chunksL[0]!, chunksR[0]!];

  const mergedL = new Float32Array(total);
  const mergedR = new Float32Array(total);
  let at = 0;
  for (let i = 0; i < chunksL.length; i += 1) {
    mergedL.set(chunksL[i]!, at);
    mergedR.set(chunksR[i]!, at);
    at += chunksL[i]!.length;
  }
  return [mergedL, mergedR];
}
