import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const execMock = vi.fn();
const writeFileMock = vi.fn();
const readFileMock = vi.fn();
const deleteFileMock = vi.fn();
const loadMock = vi.fn();
const onMock = vi.fn();
const offMock = vi.fn();

const logListeners = new Set<(event: { message: string }) => void>();

vi.mock("@ffmpeg/ffmpeg", () => ({
  FFmpeg: class MockFFmpeg {
    load = loadMock;
    writeFile = writeFileMock;
    readFile = readFileMock;
    deleteFile = deleteFileMock;
    exec = execMock;
    on = (event: string, cb: (payload: { message: string }) => void) => {
      onMock(event, cb);
      if (event === "log") logListeners.add(cb);
    };
    off = (event: string, cb: (payload: { message: string }) => void) => {
      offMock(event, cb);
      if (event === "log") logListeners.delete(cb);
    };
  },
}));

vi.mock("@ffmpeg/core?url", () => ({ default: "/mock/ffmpeg-core.js" }));
vi.mock("@ffmpeg/core/wasm?url", () => ({ default: "/mock/ffmpeg-core.wasm" }));
vi.mock("@ffmpeg/ffmpeg/worker?url", () => ({
  default: "/mock/ffmpeg-worker.js",
}));
vi.mock(
  import("@/shared/lib/worker/media-utility-client"),
  async (importOriginal) => ({
    ...(await importOriginal()),
    computeBlobFingerprint: vi.fn().mockResolvedValue("mock-fp"),
  }),
);

describe("ffmpeg-fallback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    logListeners.clear();
    loadMock.mockResolvedValue(true);
    writeFileMock.mockResolvedValue(true);
    deleteFileMock.mockResolvedValue(true);
  });

  it(
    "extracts 16kHz mono mp3 via libmp3lame when ffmpeg succeeds",
    { timeout: 30_000 },
    async () => {
      const { extractAudioWithFfmpeg } = await import("./ffmpeg-fallback");
      execMock.mockImplementationOnce(async () => {
        for (const listener of logListeners) {
          listener({ message: "Duration: 00:00:12.40, start: 0.000000" });
        }
        return 0;
      });
      readFileMock.mockResolvedValueOnce(new Uint8Array([1, 2, 3, 4]));

      const file = new File([new Uint8Array([9, 8])], "clip.mkv", {
        type: "video/x-matroska",
      });
      const result = await extractAudioWithFfmpeg(file);

      expect(result).toMatchObject({
        ok: true,
        fingerprint: "mock-fp",
        audioStartMs: 0,
      });
      // A sound track that starts late keeps the wait as silence, so words stay on the video's time line.
      expect(execMock.mock.lastCall?.[0]).toEqual(
        expect.arrayContaining(["-af", "aresample=async=1:first_pts=0"]),
      );
      if (result.ok) {
        expect(new Uint8Array(result.audio)).toEqual(
          new Uint8Array([1, 2, 3, 4]),
        );
      }
      expect(loadMock).toHaveBeenCalledWith({
        coreURL: "/mock/ffmpeg-core.js",
        wasmURL: "/mock/ffmpeg-core.wasm",
        classWorkerURL: "/mock/ffmpeg-worker.js",
      });
    },
  );

  it("reports noAudio when ffmpeg logs that the input has no audio stream", async () => {
    const { extractAudioWithFfmpeg } = await import("./ffmpeg-fallback");
    execMock.mockImplementation(async () => {
      for (const listener of logListeners) {
        listener({ message: "Output file #0 does not contain any stream" });
      }
      return 1;
    });

    const file = new File([new Uint8Array([1])], "silent.avi", {
      type: "video/x-msvideo",
    });
    const result = await extractAudioWithFfmpeg(file);

    expect(result).toEqual({ ok: false, reason: "noAudio" });
  });

  it("reports tooLong when ffmpeg duration exceeds 30 minutes", async () => {
    const { extractAudioWithFfmpeg } = await import("./ffmpeg-fallback");
    execMock.mockImplementationOnce(async () => {
      for (const listener of logListeners) {
        listener({ message: "Duration: 00:35:00.00, start: 0.000000" });
      }
      return 0;
    });

    const file = new File([new Uint8Array([1])], "long.mkv", {
      type: "video/x-matroska",
    });
    const result = await extractAudioWithFfmpeg(file);

    expect(result).toEqual({ ok: false, reason: "tooLong" });
  });

  it("returns fast-remuxed MP4 without re-encoding when canPlay succeeds", async () => {
    const { transcodeVideoWithFfmpeg } = await import("./ffmpeg-fallback");
    execMock.mockResolvedValueOnce(0);
    readFileMock.mockResolvedValueOnce(new Uint8Array([10, 20, 30]));
    const canPlay = vi.fn().mockResolvedValueOnce({
      width: 1080,
      height: 1920,
      duration: 5,
      hasAudio: true,
    });

    const file = new File([new Uint8Array([1, 2])], "sample.mkv", {
      type: "video/x-matroska",
    });
    const result = await transcodeVideoWithFfmpeg(file, canPlay);

    expect(execMock).toHaveBeenCalledTimes(1);
    expect(result.file.name).toBe("sample.mp4");
    expect(result.file.type).toBe("video/mp4");
    expect(result.probed.duration).toBe(5);
  });

  it("falls back to libx264 transcode when fast remux is still unplayable", async () => {
    const { transcodeVideoWithFfmpeg } = await import("./ffmpeg-fallback");
    execMock.mockResolvedValueOnce(0).mockResolvedValueOnce(0);
    readFileMock
      .mockResolvedValueOnce(new Uint8Array([1, 2]))
      .mockResolvedValueOnce(new Uint8Array([4, 5, 6]));
    const canPlay = vi
      .fn()
      .mockRejectedValueOnce(new Error("VideoUnsupported"))
      .mockResolvedValueOnce({
        width: 720,
        height: 1280,
        duration: 4,
        hasAudio: false,
      });

    const file = new File([new Uint8Array([1, 2])], "hevc.mov", {
      type: "video/quicktime",
    });
    const result = await transcodeVideoWithFfmpeg(file, canPlay);

    expect(execMock).toHaveBeenCalledTimes(2);
    expect(execMock.mock.calls[1]?.[0]).toContain("libx264");
    expect(result.file.name).toBe("hevc.mp4");
    expect(result.probed.width).toBe(720);
  });
});
