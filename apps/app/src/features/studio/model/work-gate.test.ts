import { describe, expect, it } from "vite-plus/test";

import { WorkGate } from "./work-gate";

const settled = async (promise: Promise<void>) => {
  let done = false;
  void promise.then(() => {
    done = true;
  });
  await Promise.resolve();
  await Promise.resolve();
  return done;
};

describe("WorkGate", () => {
  it("lets work through at once while open", async () => {
    const gate = new WorkGate();
    expect(await settled(gate.wait())).toBe(true);
  });

  it("holds work while paused", async () => {
    const gate = new WorkGate();
    gate.pause();
    expect(await settled(gate.wait())).toBe(false);
  });

  it("lets all held work go on when resumed", async () => {
    const gate = new WorkGate();
    gate.pause();
    const first = gate.wait();
    const second = gate.wait();
    gate.resume();
    expect(await settled(first)).toBe(true);
    expect(await settled(second)).toBe(true);
  });

  it("does not hold work after being paused and resumed", async () => {
    const gate = new WorkGate();
    gate.pause();
    gate.resume();
    expect(await settled(gate.wait())).toBe(true);
  });
});
