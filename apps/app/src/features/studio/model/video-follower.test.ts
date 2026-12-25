import { describe, expect, it } from "vite-plus/test";

import { VideoFollower } from "./video-follower";

const at = (time: number, seeking = false) => ({ time, seeking });

describe("VideoFollower", () => {
  it("plays at normal speed when the video is in step with the clock", () => {
    const follower = new VideoFollower();
    expect(follower.next(5, at(5.01), 0)).toEqual({ kind: "play", rate: 1 });
  });

  it("speeds a video that is a little behind up instead of seeking", () => {
    const follower = new VideoFollower();
    const step = follower.next(5, at(4.7), 0);
    expect(step.kind).toBe("play");
    expect(step.kind === "play" && step.rate).toBeGreaterThan(1);
  });

  it("slows a video that is a little ahead down instead of seeking", () => {
    const follower = new VideoFollower();
    const step = follower.next(5, at(5.3), 0);
    expect(step.kind).toBe("play");
    expect(step.kind === "play" && step.rate).toBeLessThan(1);
  });

  it("keeps the speed within bounds however far behind the video is", () => {
    const follower = new VideoFollower();
    follower.next(5, at(5), 0);
    // Far behind, but a seek was just made: only the speed may help.
    follower.next(10, at(5), 10);
    follower.seekDone(300);
    const step = follower.next(10.3, at(8.5), 316);
    expect(step).toEqual({ kind: "play", rate: 1.25 });
  });

  it("does nothing while the video is seeking", () => {
    const follower = new VideoFollower();
    expect(follower.next(5, at(2, true), 0)).toEqual({ kind: "wait" });
  });

  it("seeks ahead of the clock by the time a seek takes when the video is far off", () => {
    const follower = new VideoFollower();
    const step = follower.next(10, at(5), 0);
    expect(step.kind).toBe("seek");
    expect(step.kind === "seek" && step.to).toBeGreaterThan(10);
  });

  it("learns how long a seek takes on this device and seeks that far ahead", () => {
    const follower = new VideoFollower();
    follower.next(10, at(5), 0);
    follower.seekDone(1000);
    const later = 5000;
    const step = follower.next(30, at(20), later);
    expect(step.kind).toBe("seek");
    // Half a guess and half the one second this device took.
    expect(step.kind === "seek" && step.to - 30).toBeGreaterThan(0.5);
  });

  it("does not seek again right after a seek, so a slow phone cannot fall into a seek loop", () => {
    const follower = new VideoFollower();
    expect(follower.next(10, at(5), 0).kind).toBe("seek");
    follower.seekDone(800);
    // The seek landed short: the clock moved on while it ran.
    const step = follower.next(11.2, at(10.1), 816);
    expect(step.kind).toBe("play");
  });

  it("holds the video while the clock stands still, as it does until the sound starts", () => {
    const follower = new VideoFollower();
    expect(follower.next(3, at(3), 0).kind).toBe("play");
    expect(follower.next(3, at(3.05), 50).kind).toBe("play");
    expect(follower.next(3, at(3.2), 200)).toEqual({ kind: "hold" });
  });

  it("goes on once the clock moves again", () => {
    const follower = new VideoFollower();
    follower.next(3, at(3), 0);
    follower.next(3, at(3.2), 200);
    expect(follower.next(3.02, at(3.2), 216).kind).toBe("play");
  });

  it("jumps over a short part the video leaves out instead of showing it quickly", () => {
    const follower = new VideoFollower();
    follower.next(5, at(5), 0);
    expect(follower.next(5.6, at(5.02), 16).kind).toBe("play");
    expect(follower.next(5.6, at(5.02), 32, 5.55).kind).toBe("seek");
  });

  it("jumps over a cut right after another one, once the first jump has landed", () => {
    const follower = new VideoFollower();
    follower.next(5.6, at(5.02), 0, 5.55);
    expect(follower.next(6.3, at(5.02, true), 16, 6.25).kind).toBe("wait");
    follower.seekDone(150);
    expect(follower.next(6.4, at(5.85), 166, 6.25).kind).toBe("seek");
    follower.seekDone(300);
    expect(follower.next(6.6, at(6.5), 316, 6.25).kind).toBe("play");
  });

  it("starts counting afresh after a reset", () => {
    const follower = new VideoFollower();
    follower.next(3, at(3), 0);
    follower.reset();
    expect(follower.next(3, at(3), 500).kind).toBe("play");
  });
});
