import { describe, expect, it } from "vite-plus/test";

import { CUT_FADE, ClipReader } from "./audio-feed";

/** A second of a steady sound, in one piece. */
const steady = () => {
  let given = false;
  return {
    next: async () => {
      if (given) return null;
      given = true;
      return {
        left: new Float32Array(48_001).fill(0.5),
        right: new Float32Array(48_001).fill(0.5),
        sampleRate: 48_000,
        timestamp: 0,
      };
    },
    close: () => {},
  };
};

describe("ClipReader at a cut", () => {
  const frames = Math.round(CUT_FADE * 48_000);
  const read = async (fade: { in?: boolean; out?: boolean }) => {
    const mix: [Float32Array, Float32Array] = [
      new Float32Array(4800),
      new Float32Array(4800),
    ];
    await new ClipReader(steady, 0, 0.1, 1, 48_000, fade).addInto(mix, 0, 4800);
    return mix[0];
  };

  it("comes up from silence and goes down to it", async () => {
    const sound = await read({ in: true, out: true });
    expect(sound[0]).toBe(0);
    expect(sound[frames / 2]).toBeCloseTo(0.25, 2);
    expect(sound[2400]).toBeCloseTo(0.5);
    expect(sound[4799]).toBeLessThan(0.01);
  });

  it("leaves a clip that was not cut as it is", async () => {
    const sound = await read({});
    expect([sound[0], sound[4799]]).toEqual([0.5, 0.5]);
  });
});
