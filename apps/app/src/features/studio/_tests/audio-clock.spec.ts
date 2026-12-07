import { expect, test } from "@playwright/test";

import { AudioClock } from "../model/audio-clock";

/** A context whose time stands still until `run()`, and a wall clock the test moves by hand. */
const setup = (startTime: number, grace = 1000) => {
  let contextTime = 5;
  let running = false;
  let wall = 0;
  const clock = new AudioClock({
    startTime,
    graceMs: grace,
    contextTime: () => contextTime,
    isRunning: () => running,
    wallTime: () => wall,
  });
  return {
    clock,
    run: () => (running = true),
    stop: () => (running = false),
    advance: (seconds: number) => {
      wall += seconds * 1000;
      if (running) contextTime += seconds;
    },
  };
};

test("while the sound is not running yet the time holds where it started", () => {
  const t = setup(2);
  t.advance(0.4);
  expect(t.clock.read()).toBe(2);
});

test("once the sound runs the time follows it from where it started, with no jump back", () => {
  const t = setup(2);
  t.advance(0.4);
  t.run();
  expect(t.clock.read()).toBe(2);
  t.advance(0.5);
  expect(t.clock.read()).toBeCloseTo(2.5);
});

test("a sound that never starts gives the time back to the frame clock", () => {
  const t = setup(2, 1000);
  t.advance(1.2);
  expect(t.clock.read()).toBeNull();
  expect(t.clock.gaveUp).toBe(true);
});

test("a sound that stops after it ran gives the time back at once", () => {
  const t = setup(0);
  t.run();
  t.advance(1);
  t.stop();
  expect(t.clock.read()).toBeNull();
});
