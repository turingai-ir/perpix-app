import type { DenoiseEngine } from "./denoise-engine";
import { processFrames } from "./denoise-frames";

export interface ChannelRunner {
  /** Cleans the next stretch of the channel. */
  run: (samples: Float32Array) => Promise<Float32Array>;
  close: () => void;
}

const inPlace = (engine: DenoiseEngine): ChannelRunner => {
  const channel = engine.createChannel();
  return {
    run: async (samples) => processFrames(engine.frame, channel, samples),
    close: () => channel.destroy(),
  };
};

const onThread = (): ChannelRunner => {
  const worker = new Worker(
    new URL("./denoise-channel.worker.ts", import.meta.url),
    { type: "module" },
  );
  return {
    run: (samples) =>
      new Promise((resolve, reject) => {
        worker.onmessage = ({ data }: MessageEvent<unknown>) => {
          if (data instanceof Float32Array) resolve(data);
          else reject(new Error(String(data)));
        };
        worker.onerror = () => reject(new Error("The sound thread failed"));
        // A copy is sent: the caller's samples stay whole.
        worker.postMessage(samples);
      }),
    close: () => worker.terminate(),
  };
};

/**
 * A runner for each of `count` channels. With more than one, each gets a thread of its own, so the two channels of a
 * phone's recording take the time of one. Where a worker cannot start workers, they are cleaned in turn here.
 */
export const channelRunners = (
  engine: DenoiseEngine,
  count: number,
): ChannelRunner[] => {
  const threaded = count > 1 && typeof Worker !== "undefined";
  return Array.from({ length: count }, () =>
    threaded ? onThread() : inPlace(engine),
  );
};
