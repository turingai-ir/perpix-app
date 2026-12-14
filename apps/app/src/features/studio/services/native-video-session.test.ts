import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { NativeVideoSession } from "./native-video-session";

interface MockVideo {
  muted: boolean;
  playsInline: boolean;
  preload: string;
  disablePictureInPicture: boolean;
  src: string;
  videoWidth: number;
  videoHeight: number;
  readyState: number;
  paused: boolean;
  seeking: boolean;
  currentTime: number;
  currentTimeSets: number[];
  play: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
  load: ReturnType<typeof vi.fn>;
  removeAttribute: ReturnType<typeof vi.fn>;
  addEventListener: ReturnType<typeof vi.fn>;
  requestVideoFrameCallback: ReturnType<typeof vi.fn>;
  cancelVideoFrameCallback: ReturnType<typeof vi.fn>;
  emit: (event: string) => void;
}

function createMockVideo(): MockVideo {
  const listeners = new Map<string, Array<() => void>>();
  let _currentTime = 0;
  const video: MockVideo = {
    muted: false,
    playsInline: false,
    preload: "",
    disablePictureInPicture: false,
    src: "",
    videoWidth: 1080,
    videoHeight: 1920,
    readyState: 4,
    paused: true,
    seeking: false,
    currentTimeSets: [],
    get currentTime() {
      return _currentTime;
    },
    set currentTime(value: number) {
      _currentTime = value;
      video.currentTimeSets.push(value);
    },
    play: vi.fn(async () => {
      video.paused = false;
    }),
    pause: vi.fn(() => {
      video.paused = true;
    }),
    load: vi.fn(),
    removeAttribute: vi.fn(),
    addEventListener: vi.fn((event: string, cb: () => void) => {
      const list = listeners.get(event) ?? [];
      list.push(cb);
      listeners.set(event, list);
    }),
    requestVideoFrameCallback: vi.fn(() => 1),
    cancelVideoFrameCallback: vi.fn(),
    emit(event: string) {
      const list = listeners.get(event) ?? [];
      listeners.delete(event);
      for (const cb of list) cb();
    },
  };
  return video;
}

describe("NativeVideoSession", () => {
  let mockVideo: MockVideo;
  const origCreateElement = globalThis.document?.createElement;
  const origCreateObjectURL = URL.createObjectURL;
  const origRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    mockVideo = createMockVideo();
    vi.stubGlobal("document", {
      createElement: vi.fn(() => mockVideo),
    });
    URL.createObjectURL = vi.fn(() => "blob:mock");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    if (origCreateElement) {
      vi.unstubAllGlobals();
    }
    URL.createObjectURL = origCreateObjectURL;
    URL.revokeObjectURL = origRevokeObjectURL;
  });

  it("does not re-seek when play is called right after scrubbing to the same time", async () => {
    const target = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage: vi.fn() }),
    } as unknown as HTMLCanvasElement;
    const onError = vi.fn();
    const session = new NativeVideoSession(
      new Blob(["x"]),
      target,
      vi.fn(),
      onError,
    );

    const seekPromise = session.seek(5.1);
    mockVideo.emit("seeked");
    await seekPromise;

    mockVideo.currentTimeSets.length = 0;
    await session.play(5.1);

    expect(mockVideo.currentTimeSets).toEqual([]);
    expect(mockVideo.play).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();

    session.dispose();
  });

  it("does not reset currentTime on play ticks while video is still seeking", async () => {
    const target = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage: vi.fn() }),
    } as unknown as HTMLCanvasElement;
    const session = new NativeVideoSession(new Blob(["x"]), target, vi.fn());

    await session.play(5.1);
    mockVideo.currentTimeSets.length = 0;
    mockVideo.seeking = true;

    await session.play(5.6);

    expect(mockVideo.currentTimeSets).toEqual([]);
    session.dispose();
  });

  it("ignores AbortError from video.play() without triggering onError", async () => {
    const target = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage: vi.fn() }),
    } as unknown as HTMLCanvasElement;
    const onError = vi.fn();
    mockVideo.play.mockRejectedValueOnce(
      new DOMException("interrupted", "AbortError"),
    );
    const session = new NativeVideoSession(
      new Blob(["x"]),
      target,
      vi.fn(),
      onError,
    );

    await session.play(2.0);
    expect(onError).not.toHaveBeenCalled();
    session.dispose();
  });
});
