import type { DenoiseChannel } from "./denoise-engine";

/** `samples` through one channel of the engine, a whole frame at a time; what comes out is as long as what went in. */
export const processFrames = (
  frame: number,
  channel: DenoiseChannel,
  samples: Float32Array,
): Float32Array<ArrayBuffer> => {
  const out = new Float32Array(samples.length);
  const piece = new Float32Array(frame);
  for (let at = 0; at + frame <= samples.length; at += frame) {
    piece.set(samples.subarray(at, at + frame));
    channel.process(piece);
    out.set(piece, at);
  }
  return out;
};
