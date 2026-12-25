import { describe, expect, it, vi } from "vite-plus/test";

import { FallbackVideoSession } from "./fallback-video-session";
import type { PreviewSession } from "./preview-session";

const fake = (): PreviewSession => ({
  seek: vi.fn().mockResolvedValue(undefined),
  play: vi.fn().mockResolvedValue(undefined),
  release: vi.fn(),
  dispose: vi.fn(),
});

function setup() {
  const primary = fake();
  const fallback = fake();
  const errors: Array<() => void> = [];
  const fallbackErrors: Array<() => void> = [];
  const onError = vi.fn();
  const session = new FallbackVideoSession(
    (error) => {
      errors.push(error);
      return primary;
    },
    (error) => {
      fallbackErrors.push(error);
      return fallback;
    },
    onError,
  );
  return { session, primary, fallback, errors, fallbackErrors, onError };
}

describe("FallbackVideoSession", () => {
  it("uses the primary session until it fails", () => {
    const { session, primary, fallback, fallbackErrors } = setup();
    void session.seek(1);
    void session.play(2, 1.5, 0.5);
    session.release();
    expect(primary.seek).toHaveBeenCalledWith(1);
    expect(primary.play).toHaveBeenCalledWith(2, 1.5, 0.5);
    expect(primary.release).toHaveBeenCalled();
    expect(fallbackErrors).toHaveLength(0);
    expect(fallback.seek).not.toHaveBeenCalled();
  });

  it("swaps to the fallback on the first error and repeats the last play", () => {
    const { session, primary, fallback, errors, onError } = setup();
    void session.seek(1);
    void session.play(3.5, 2, 3);
    errors[0]();
    expect(primary.dispose).toHaveBeenCalled();
    expect(fallback.play).toHaveBeenCalledWith(3.5, 2, 3);
    expect(onError).not.toHaveBeenCalled();
  });

  it("repeats the last seek when it was a seek", () => {
    const { session, fallback, errors } = setup();
    void session.seek(4);
    errors[0]();
    expect(fallback.seek).toHaveBeenCalledWith(4);
    expect(fallback.play).not.toHaveBeenCalled();
  });

  it("sends later calls to the fallback", () => {
    const { session, primary, fallback, errors } = setup();
    errors[0]();
    void session.play(7, 1, 0);
    expect(fallback.play).toHaveBeenCalledWith(7, 1, 0);
    expect(primary.play).not.toHaveBeenCalled();
  });

  it("reports the error only when the fallback fails too", () => {
    const { errors, fallbackErrors, onError } = setup();
    errors[0]();
    expect(onError).not.toHaveBeenCalled();
    fallbackErrors[0]();
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("ignores an error after dispose", () => {
    const { session, errors, fallbackErrors } = setup();
    session.dispose();
    errors[0]();
    expect(fallbackErrors).toHaveLength(0);
  });
});
