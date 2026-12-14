import { describe, expect, it } from "vite-plus/test";

import { WorkGate } from "../model/work-gate";
import { gatedReader } from "./gated-source";

describe("gatedReader", () => {
  it("reads the asked bytes of the blob", async () => {
    const reader = gatedReader(
      new Blob([new Uint8Array([1, 2, 3, 4])]),
      new WorkGate(),
    );
    expect(await reader.getSize()).toBe(4);
    expect([...(await reader.read(1, 3))]).toEqual([2, 3]);
  });

  it("does not read while the gate is paused, and reads once it opens", async () => {
    const gate = new WorkGate();
    const reader = gatedReader(new Blob([new Uint8Array([7, 8])]), gate);
    gate.pause();
    let bytes: Uint8Array | null = null;
    void reader.read(0, 2).then((read) => {
      bytes = read;
    });
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(bytes).toBeNull();

    gate.resume();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect([...(bytes ?? [])]).toEqual([7, 8]);
  });
});
