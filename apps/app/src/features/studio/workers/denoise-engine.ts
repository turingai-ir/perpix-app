/** One channel of sound going through a denoiser, a frame at a time, keeping what it needs between frames. */
export interface DenoiseChannel {
  /** Takes the noise out of `frame` (samples from -1 to 1, `engine.frame` of them), in place. */
  process: (frame: Float32Array) => void;
  destroy: () => void;
}

/**
 * What takes the noise out of a sound. The rest of the work (reading the sound, putting it back in step, writing
 * the file) knows only this, so a second engine is a new file here and a line in `loadDenoiseEngine`.
 * All engines work on sound at 48 kHz.
 */
export interface DenoiseEngine {
  /** How many samples one frame is. */
  readonly frame: number;
  /** How many samples what comes out trails what went in: they are taken off the front of the result. */
  readonly delay: number;
  createChannel: () => DenoiseChannel;
}

export type DenoiseEngineId = "rnnoise";

/**
 * The engine a clean sound is made with. The file it is kept in is named by the video alone, so a new default (or a
 * second engine chosen by the device) must change that name too, or old files would be taken for new ones.
 */
export const DEFAULT_DENOISE_ENGINE: DenoiseEngineId = "rnnoise";

/** Loads an engine; its code and model are fetched only now, so a design that never denoises never pays for them. */
export async function loadDenoiseEngine(
  id: DenoiseEngineId = DEFAULT_DENOISE_ENGINE,
): Promise<DenoiseEngine> {
  switch (id) {
    case "rnnoise": {
      const { loadRnnoise } = await import("./denoise-rnnoise");
      return loadRnnoise();
    }
  }
}
