import { expect, test } from "@playwright/test";

import { FrameCursor, type TimedFrame } from "../services/frame-cursor";

const frame = (timestamp: number): TimedFrame => ({
  timestamp,
  canvas: { id: timestamp } as unknown as CanvasImageSource,
});

async function* frames(times: number[]) {
  for (const time of times) yield frame(time);
}

test("advance returns the latest frame that is due and nothing before the first", async () => {
  const cursor = new FrameCursor(frames([0.5, 1, 1.5]));
  expect(await cursor.advance(0.2)).toBeNull();
  expect((await cursor.advance(1.2))?.timestamp).toBe(1);
});

test("advance returns null when no new frame is due", async () => {
  const cursor = new FrameCursor(frames([0, 1]));
  expect((await cursor.advance(0.5))?.timestamp).toBe(0);
  expect(await cursor.advance(0.9)).toBeNull();
});

test("at shows the first frame before it is due, then follows time", async () => {
  const cursor = new FrameCursor(frames([0.5, 1]));
  expect(await cursor.at(0)).toEqual({ id: 0.5 });
  expect(await cursor.at(1)).toEqual({ id: 1 });
});

test("at keeps the last frame when the video has ended", async () => {
  const cursor = new FrameCursor(frames([0, 1]));
  expect(await cursor.at(5)).toEqual({ id: 1 });
  expect(await cursor.at(6)).toEqual({ id: 1 });
});
