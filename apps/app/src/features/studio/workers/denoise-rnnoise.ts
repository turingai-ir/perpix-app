import { Rnnoise } from "@shiguredo/rnnoise-wasm";

import type { DenoiseEngine } from "./denoise-engine";

/**
 * RNNoise hands a frame back about two frames late (its output overlaps the next input): the sound that comes out
 * starts this many samples after it went in. 960 is measured at 48 kHz in Chrome; cross-correlation found 959.
 */
const DELAY = 960;
/** RNNoise takes sound as 16-bit samples: what is held as -1 to 1 is scaled to that and back. */
const PCM_SCALE = 32768;

/** RNNoise: small (about 3 MB), quick, and good on steady noise; it can blur a voice that was clean to begin with. */
export async function loadRnnoise(): Promise<DenoiseEngine> {
  const rnnoise = await Rnnoise.load();
  const frame = rnnoise.frameSize;
  return {
    frame,
    delay: DELAY,
    createChannel: () => {
      const state = rnnoise.createDenoiseState();
      return {
        process: (samples) => {
          for (let index = 0; index < frame; index++) {
            samples[index] = samples[index]! * PCM_SCALE;
          }
          state.processFrame(samples);
          for (let index = 0; index < frame; index++) {
            samples[index] = Math.max(
              -1,
              Math.min(1, samples[index]! / PCM_SCALE),
            );
          }
        },
        destroy: () => state.destroy(),
      };
    },
  };
}
