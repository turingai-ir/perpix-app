import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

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
  playbackRate: number;
  getVideoPlaybackQuality?: () => {
    droppedVideoFrames: number;
    totalVideoFrames: number;
  };
  play: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
  load: ReturnType<typeof vi.fn>;
  removeAttribute: ReturnType<typeof vi.fn>;
  addEventListener: ReturnType<typeof vi.fn>;
  requestVideoFrameCallback: ReturnType<typeof vi.fn>;
  cancelVideoFrameCallback: ReturnType<typeof vi.fn>;
  emit: (event: string) => void;
  presentFrame: () => void;
}

function createMockVideo(): MockVideo {
  const listeners = new Map<string, Array<() => void>>();
  let _currentTime = 0;
  let frameCallback: (() => void) | null = null;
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
    playbackRate: 1,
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
    requestVideoFrameCallback: vi.fn((callback: () => void) => {
      frameCallback = callback;
      return 1;
    }),
    cancelVideoFrameCallback: vi.fn(),
    emit(event: string) {
      const list = listeners.get(event) ?? [];
      listeners.delete(event);
      for (const cb of list) cb();
    },
    presentFrame() {
      const callback = frameCallback;
      frameCallback = null;
      callback?.();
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

  it("resolves a pending seek when disposed before seeked fires", async () => {
    const target = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage: vi.fn() }),
    } as unknown as HTMLCanvasElement;
    const session = new NativeVideoSession(new Blob(["x"]), target, vi.fn());

    const seekPromise = session.seek(4.2);
    session.dispose();
    await expect(seekPromise).resolves.toBeUndefined();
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

  describe("following the clock while playing", () => {
    let now = 0;
    const target = () =>
      ({
        width: 0,
        height: 0,
        getContext: () => ({ drawImage: vi.fn() }),
      }) as unknown as HTMLCanvasElement;

    beforeEach(() => {
      now = 0;
      vi.spyOn(performance, "now").mockImplementation(() => now);
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("plays a little faster instead of seeking when the picture is a little behind", async () => {
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target(),
        vi.fn(),
      );
      mockVideo.currentTime = 5;
      await session.play(5);
      mockVideo.currentTimeSets.length = 0;
      now = 16;
      await session.play(5.4);

      expect(mockVideo.currentTimeSets).toEqual([]);
      expect(mockVideo.playbackRate).toBeGreaterThan(1);
      session.dispose();
    });

    it("seeks ahead of the clock when the picture is far behind, and says so", async () => {
      const onEvent = vi.fn();
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target(),
        vi.fn(),
        vi.fn(),
        onEvent,
      );
      mockVideo.currentTime = 5;
      await session.play(5);
      mockVideo.currentTimeSets.length = 0;
      now = 16;
      await session.play(10);

      expect(mockVideo.currentTimeSets).toHaveLength(1);
      expect(mockVideo.currentTimeSets[0]).toBeGreaterThan(10);
      expect(mockVideo.playbackRate).toBe(1);
      expect(onEvent).toHaveBeenCalledWith({ type: "resync" });
      session.dispose();
    });

    it("does not seek again right after a seek landed short", async () => {
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target(),
        vi.fn(),
      );
      mockVideo.currentTime = 5;
      await session.play(5);
      now = 16;
      await session.play(10);
      now = 900;
      mockVideo.emit("seeked");
      mockVideo.currentTimeSets.length = 0;
      now = 916;
      await session.play(11.5);

      expect(mockVideo.currentTimeSets).toEqual([]);
      expect(mockVideo.playbackRate).toBeGreaterThan(1);
      session.dispose();
    });

    it("holds the picture while the clock stands still waiting for the sound", async () => {
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target(),
        vi.fn(),
      );
      mockVideo.currentTime = 3;
      await session.play(3);
      now = 200;
      mockVideo.currentTime = 3;
      await session.play(3);

      expect(mockVideo.pause).toHaveBeenCalled();
      expect(mockVideo.paused).toBe(true);
      now = 216;
      await session.play(3.02);
      expect(mockVideo.paused).toBe(false);
      session.dispose();
    });

    it("reports a stall when the video waits for data while playing", async () => {
      const onEvent = vi.fn();
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target(),
        vi.fn(),
        vi.fn(),
        onEvent,
      );
      mockVideo.currentTime = 1;
      await session.play(1);
      mockVideo.emit("waiting");

      expect(onEvent).toHaveBeenCalledWith({ type: "stall" });
      session.dispose();
    });

    it("reports how far the picture was from the clock over a window, with dropped frames", async () => {
      const onEvent = vi.fn();
      let dropped = 0;
      let total = 0;
      mockVideo.getVideoPlaybackQuality = () => ({
        droppedVideoFrames: dropped,
        totalVideoFrames: total,
      });
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target(),
        vi.fn(),
        vi.fn(),
        onEvent,
      );
      mockVideo.currentTime = 1;
      await session.play(1);
      mockVideo.currentTime = 2.1;
      dropped = 6;
      total = 60;
      now = 2000;
      await session.play(2);

      expect(onEvent).toHaveBeenCalledWith({
        type: "sync",
        drift: expect.any(Number),
        dropShare: 0.1,
      });
      session.dispose();
    });

    it("reports handing over to the frame decoder when the browser will not play the video", async () => {
      const onEvent = vi.fn();
      const onError = vi.fn();
      mockVideo.play.mockRejectedValueOnce(
        new DOMException("blocked", "NotAllowedError"),
      );
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target(),
        vi.fn(),
        onError,
        onEvent,
      );
      mockVideo.currentTime = 1;
      await session.play(1);

      expect(onEvent).toHaveBeenCalledWith({ type: "fallback" });
      expect(onError).toHaveBeenCalledTimes(1);
      session.dispose();
    });
  });

  describe("showing the element itself", () => {
    const canvas = () => {
      const drawImage = vi.fn();
      const target = {
        width: 0,
        height: 0,
        getContext: () => ({ drawImage }),
      } as unknown as HTMLCanvasElement;
      return { target, drawImage };
    };

    it("hands its element over to be shown once it has a picture", () => {
      const onElement = vi.fn();
      const { target } = canvas();
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target,
        vi.fn(),
        vi.fn(),
        vi.fn(),
        { onElement },
      );
      mockVideo.presentFrame();

      expect(onElement).toHaveBeenCalledWith(mockVideo);
      session.dispose();
    });

    it("waits for the first frame: loaded alone does not mean there is a picture", () => {
      vi.useFakeTimers();
      const onElement = vi.fn();
      const { target } = canvas();
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target,
        vi.fn(),
        vi.fn(),
        vi.fn(),
        { onElement },
      );
      mockVideo.emit("loadeddata");
      expect(onElement).not.toHaveBeenCalled();

      // A browser that presents no frame of a video that is not in the page still gets it shown.
      vi.advanceTimersByTime(1_000);
      expect(onElement).toHaveBeenCalledTimes(1);
      mockVideo.presentFrame();
      expect(onElement).toHaveBeenCalledTimes(1);
      session.dispose();
      vi.useRealTimers();
    });

    it("does not copy frames onto the canvas when nothing needs the copy", async () => {
      const onFrame = vi.fn();
      const { target, drawImage } = canvas();
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target,
        onFrame,
        vi.fn(),
        vi.fn(),
        { onElement: vi.fn(), copyFrames: () => false },
      );
      mockVideo.presentFrame();
      const seeking = session.seek(2);
      mockVideo.emit("seeked");
      await seeking;

      expect(onFrame).toHaveBeenCalled();
      expect(drawImage).not.toHaveBeenCalled();
      session.dispose();
    });

    it("copies frames onto the canvas while something reads it", () => {
      const { target, drawImage } = canvas();
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target,
        vi.fn(),
        vi.fn(),
        vi.fn(),
        { onElement: vi.fn(), copyFrames: () => true },
      );
      mockVideo.presentFrame();

      expect(drawImage).toHaveBeenCalledTimes(1);
      session.dispose();
    });

    it("leaves its last picture on the canvas when it goes, then takes its element back", () => {
      const onElement = vi.fn();
      const { target, drawImage } = canvas();
      const session = new NativeVideoSession(
        new Blob(["x"]),
        target,
        vi.fn(),
        vi.fn(),
        vi.fn(),
        { onElement, copyFrames: () => false },
      );
      mockVideo.presentFrame();
      session.dispose();

      expect(drawImage).toHaveBeenCalledTimes(1);
      expect(onElement).toHaveBeenLastCalledWith(null);
    });
  });
});
