import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const getCanvasMock = vi.fn();
const canvasesMock = vi.fn();
const computeDurationMock = vi.fn();
const getPrimaryVideoTrackMock = vi.fn();
const inputDisposeMock = vi.fn();

vi.mock("mediabunny", () => ({
  CanvasSink: class MockCanvasSink {
    getCanvas = getCanvasMock;
    canvases = canvasesMock;
  },
}));

vi.mock("./media-input", () => ({
  openVideo: () => ({
    getPrimaryVideoTrack: getPrimaryVideoTrackMock,
    dispose: inputDisposeMock,
  }),
}));

vi.mock("./engine-capability", () => ({
  deviceTier: () => ({ maxSide: 1280, maxDecoders: 2 }),
}));

import { VideoSession } from "./video-session";

const createTarget = () =>
  ({
    width: 1,
    height: 1,
    getContext: () => ({ drawImage: vi.fn() }),
  }) as unknown as OffscreenCanvas;

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe("VideoSession", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    computeDurationMock.mockResolvedValue(5);
    getPrimaryVideoTrackMock.mockResolvedValue({
      displayWidth: 1280,
      displayHeight: 720,
      computeDuration: computeDurationMock,
    });
    canvasesMock.mockImplementation(async function* () {
      yield { canvas: {}, timestamp: 1 };
    });
  });

  it("coalesces rapid seeks into single-flight decodes and lands on the latest time", async () => {
    const first = deferred<{ canvas: object; timestamp: number } | null>();
    const last = deferred<{ canvas: object; timestamp: number } | null>();
    getCanvasMock
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(last.promise);

    const onFrame = vi.fn();
    const session = new VideoSession(new Blob([]), createTarget(), onFrame);

    const p1 = session.seek(0.5);
    await vi.waitFor(() => {
      expect(getCanvasMock).toHaveBeenCalledTimes(1);
    });

    const p2 = session.seek(1.0);
    const p3 = session.seek(2.0);
    const p4 = session.seek(3.0);

    // Only one getCanvas call should be in flight while scrubbing.
    expect(getCanvasMock).toHaveBeenCalledTimes(1);
    expect(getCanvasMock).toHaveBeenCalledWith(0.5);

    first.resolve({ canvas: {}, timestamp: 0.5 });
    await vi.waitFor(() => {
      expect(getCanvasMock).toHaveBeenCalledTimes(2);
    });
    expect(getCanvasMock).toHaveBeenLastCalledWith(3.0);

    last.resolve({ canvas: {}, timestamp: 3.0 });
    await Promise.all([p1, p2, p3, p4]);

    expect(onFrame).toHaveBeenCalledTimes(2);
  });

  it("still draws on seek after play at the same timestamp", async () => {
    getCanvasMock.mockResolvedValue({ canvas: {}, timestamp: 1.0 });
    const onFrame = vi.fn();
    const session = new VideoSession(new Blob([]), createTarget(), onFrame);

    await session.play(1.0);
    onFrame.mockClear();

    await session.seek(1.0);
    expect(getCanvasMock).toHaveBeenCalledWith(1.0);
    expect(onFrame).toHaveBeenCalledTimes(1);
  });

  it("clamps seeks at the end of the track and falls back if getCanvas returns null", async () => {
    getCanvasMock
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ canvas: {}, timestamp: 4.94 });
    const onFrame = vi.fn();
    const session = new VideoSession(new Blob([]), createTarget(), onFrame);

    await session.seek(5.5);

    expect(getCanvasMock).toHaveBeenNthCalledWith(1, 4.999);
    expect(getCanvasMock).toHaveBeenNthCalledWith(2, 4.949);
    expect(onFrame).toHaveBeenCalledTimes(1);
  });

  it("retries a failed seek without losing the requested timestamp", async () => {
    getCanvasMock
      .mockRejectedValueOnce(new Error("decode error"))
      .mockResolvedValueOnce({ canvas: {}, timestamp: 2.0 });
    const onFrame = vi.fn();
    const onError = vi.fn();
    const session = new VideoSession(
      new Blob([]),
      createTarget(),
      onFrame,
      onError,
    );

    await session.seek(2.0);

    expect(onError).not.toHaveBeenCalled();
    expect(getCanvasMock).toHaveBeenCalledTimes(2);
    expect(onFrame).toHaveBeenCalledTimes(1);
  });
});
