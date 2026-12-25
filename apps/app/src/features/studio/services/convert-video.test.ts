import { beforeEach, expect, it, vi } from "vite-plus/test";

const platform = vi.hoisted(() => ({ loadNativeConverter: vi.fn() }));
const ffmpeg = vi.hoisted(() => ({ transcodeVideoWithFfmpeg: vi.fn() }));
const probe = vi.hoisted(() => ({ probeVideo: vi.fn() }));
vi.mock("@/shared/platform", () => platform);
vi.mock("./ffmpeg-fallback", () => ffmpeg);
vi.mock("./video-probe", () => probe);
vi.mock("@/shared/lib/observability", () => ({ captureError: vi.fn() }));

import { convertVideo, soundFromPhone } from "./convert-video";

const file = new File(["x"], "clip.old.avi");
const probed = { width: 1, height: 1, duration: 1, hasAudio: true };
const byFfmpeg = { file: new File(["f"], "clip.mp4"), probed };
const convertMedia = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  probe.probeVideo.mockResolvedValue(probed);
  ffmpeg.transcodeVideoWithFfmpeg.mockResolvedValue(byFfmpeg);
  platform.loadNativeConverter.mockResolvedValue({ convertMedia });
  convertMedia.mockResolvedValue(new Blob(["mp4"]));
});

it("uses ffmpeg in a browser", async () => {
  platform.loadNativeConverter.mockResolvedValue(null);
  expect(await convertVideo(file)).toBe(byFfmpeg);
});

it("uses the phone's codecs in the app, without loading ffmpeg", async () => {
  const converted = await convertVideo(file);
  expect(converted.file.name).toBe("clip.old.mp4");
  expect(converted.probed).toBe(probed);
  expect(ffmpeg.transcodeVideoWithFfmpeg).not.toHaveBeenCalled();
});

it("goes on to ffmpeg when the phone cannot, or makes what cannot be played", async () => {
  convertMedia.mockRejectedValueOnce(new Error("no decoder"));
  expect(await convertVideo(file)).toBe(byFfmpeg);
  probe.probeVideo.mockRejectedValueOnce(new Error("unsupported"));
  expect(await convertVideo(file)).toBe(byFfmpeg);
});

it("takes the sound of a library video by its place, without copying it", async () => {
  const url = "https://app.example/_perpix_media_/design/video";
  await soundFromPhone({ url, size: 5 });
  expect(convertMedia).toHaveBeenCalledWith("design/video", {
    soundOnly: true,
  });
});
