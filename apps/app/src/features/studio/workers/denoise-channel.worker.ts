import { loadDenoiseEngine, type DenoiseChannel } from "./denoise-engine";
import { processFrames } from "./denoise-frames";

/** One channel of sound, cleaned on a thread of its own: each message is the next stretch of it. */
let channel: Promise<{ frame: number; state: DenoiseChannel }> | null = null;

const open = () =>
  (channel ??= loadDenoiseEngine().then((engine) => ({
    frame: engine.frame,
    state: engine.createChannel(),
  })));

self.onmessage = async ({ data }: MessageEvent<Float32Array>) => {
  try {
    const { frame, state } = await open();
    const out = processFrames(frame, state, data);
    self.postMessage(out, { transfer: [out.buffer] });
  } catch (error) {
    self.postMessage(String(error));
  }
};
