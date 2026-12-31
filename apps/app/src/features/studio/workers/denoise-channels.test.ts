import { afterEach, expect, it, vi } from "vite-plus/test";

import { channelRunners } from "./denoise-channels";
import type { DenoiseEngine } from "./denoise-engine";

const destroy = vi.fn();
/** Halves what it is given, four samples at a time. */
const engine: DenoiseEngine = {
  frame: 4,
  delay: 0,
  createChannel: () => ({
    process: (samples) => samples.forEach((s, i) => (samples[i] = s / 2)),
    destroy,
  }),
};

afterEach(() => vi.unstubAllGlobals());

it("cleans a single channel here, whole frames only", async () => {
  const [runner] = channelRunners(engine, 1);
  const input = new Float32Array([2, 4, 6, 8, 10]);
  expect([...(await runner!.run(input))]).toEqual([1, 2, 3, 4, 0]);
  expect([...input]).toEqual([2, 4, 6, 8, 10]);
  runner!.close();
  expect(destroy).toHaveBeenCalled();
});

it("cleans here when there are no threads to be had", async () => {
  vi.stubGlobal("Worker", undefined);
  const runners = channelRunners(engine, 2);
  const out = await runners[1]!.run(new Float32Array([2, 2, 2, 2]));
  expect([...out]).toEqual([1, 1, 1, 1]);
});
