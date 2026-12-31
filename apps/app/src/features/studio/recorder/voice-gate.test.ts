import { describe, expect, it } from "vite-plus/test";

import { VoiceGate, levelOf } from "./voice-gate";

/** What the gate says at the end of `seconds` of one loudness, heard 50 times a second. */
const hearFor = (
  gate: VoiceGate,
  level: number,
  from: number,
  seconds: number,
) => {
  let on = false;
  for (let step = 0; step <= seconds * 50; step += 1) {
    on = gate.hear(level, from + step / 50);
  }
  return on;
};

describe("VoiceGate", () => {
  it("hears a voice in a quiet room and its end", () => {
    const gate = new VoiceGate();
    expect(hearFor(gate, -75, 0, 1)).toBe(false);
    expect(hearFor(gate, -30, 1, 1)).toBe(true);
    expect(hearFor(gate, -75, 2, 0.4)).toBe(true);
    expect(hearFor(gate, -75, 2.4, 0.5)).toBe(false);
  });

  it("hears a voice that is there from the first moment", () => {
    expect(new VoiceGate().hear(-30, 0)).toBe(true);
  });

  it("does not take a noisy room for a voice, and still hears one over it", () => {
    const gate = new VoiceGate();
    hearFor(gate, -45, 0, 10);
    expect(hearFor(gate, -45, 10, 1)).toBe(false);
    expect(hearFor(gate, -25, 11, 0.2)).toBe(true);
  });

  it("goes on through a long sentence, with the gaps between its words", () => {
    const gate = new VoiceGate();
    hearFor(gate, -70, 0, 1);
    let time = 1;
    for (let word = 0; word < 60; word += 1) {
      expect(hearFor(gate, -28, time, 0.35)).toBe(true);
      expect(hearFor(gate, -65, time + 0.35, 0.15)).toBe(true);
      time += 0.5;
    }
  });
});

describe("levelOf", () => {
  it("is 0 for the loudest sound and never minus infinity", () => {
    expect(levelOf(new Float32Array(8).fill(1))).toBeCloseTo(0);
    expect(levelOf(new Float32Array(8).fill(0.1))).toBeCloseTo(-20);
    expect(levelOf(new Float32Array(8))).toBe(-100);
  });
});
