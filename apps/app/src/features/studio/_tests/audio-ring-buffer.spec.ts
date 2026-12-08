import { expect, test } from "@playwright/test";

import { AudioRingBuffer } from "../model/audio-ring-buffer";

test("writes and reads stereo frames in FIFO order across wrap-around", () => {
  const ring = new AudioRingBuffer(8);
  const wL = new Float32Array([1, 2, 3, 4, 5]);
  const wR = new Float32Array([11, 12, 13, 14, 15]);
  expect(ring.write(wL, wR)).toBe(5);
  expect(ring.available).toBe(5);
  expect(ring.free).toBe(3);

  const outL = new Float32Array(3);
  const outR = new Float32Array(3);
  expect(ring.read(outL, outR)).toBe(3);
  expect([...outL]).toEqual([1, 2, 3]);
  expect([...outR]).toEqual([11, 12, 13]);
  expect(ring.available).toBe(2);

  // Write 5 more so writeIndex wraps past capacity 8.
  const wL2 = new Float32Array([6, 7, 8, 9, 10]);
  const wR2 = new Float32Array([16, 17, 18, 19, 20]);
  expect(ring.write(wL2, wR2)).toBe(5);
  expect(ring.available).toBe(7);

  const fullL = new Float32Array(8);
  const fullR = new Float32Array(8);
  expect(ring.read(fullL, fullR)).toBe(7);
  expect([...fullL]).toEqual([4, 5, 6, 7, 8, 9, 10, 0]);
  expect([...fullR]).toEqual([14, 15, 16, 17, 18, 19, 20, 0]);
  expect(ring.available).toBe(0);
});

test("drops overflow without corrupting buffered samples and clears cleanly", () => {
  const ring = new AudioRingBuffer(4);
  expect(
    ring.write(
      new Float32Array([1, 2, 3, 4, 5]),
      new Float32Array([1, 2, 3, 4, 5]),
    ),
  ).toBe(4);
  expect(ring.free).toBe(0);
  ring.clear();
  expect(ring.available).toBe(0);
  const outL = new Float32Array(2);
  const outR = new Float32Array(2);
  outL.fill(9);
  expect(ring.read(outL, outR)).toBe(0);
  expect([...outL]).toEqual([0, 0]);
});
