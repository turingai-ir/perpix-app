import { beforeEach, expect, it, vi } from "vite-plus/test";

const native = vi.hoisted(() => ({
  findNative: vi.fn(),
  writeNative: vi.fn(),
  removeNative: vi.fn(),
}));
const opfs = vi.hoisted(() => ({
  listAllFiles: vi.fn(),
  readFile: vi.fn(),
  removeFile: vi.fn(),
}));
const app = vi.hoisted(() => ({ canWriteNativeMedia: vi.fn() }));
const media = vi.hoisted(() => ({ isMediaInUse: vi.fn() }));
const captureError = vi.hoisted(() => vi.fn());
vi.mock("../storage/native-media", () => native);
vi.mock("../storage/opfs", () => opfs);
vi.mock("@/shared/platform", () => app);
vi.mock("./video-media", () => media);
vi.mock("@/shared/lib/observability", () => ({ captureError }));

import { moveVideosToAppFiles } from "./move-to-app-files";

/** What the app's files hold; a blob stands for the file there. */
let stored: Map<string, Blob>;

beforeEach(() => {
  vi.resetAllMocks();
  stored = new Map();
  app.canWriteNativeMedia.mockReturnValue(true);
  media.isMediaInUse.mockReturnValue(false);
  opfs.listAllFiles.mockResolvedValue([
    "designs/d/media/m",
    "designs/d/proxy/m",
  ]);
  opfs.readFile.mockResolvedValue(new Blob(["video"]));
  native.findNative.mockImplementation(
    async (design: string, id: string) => stored.get(`${design}/${id}`) ?? null,
  );
  native.writeNative.mockImplementation(
    async (design: string, id: string, file: Blob) => {
      stored.set(`${design}/${id}`, file);
      return true;
    },
  );
});

it("moves a video and removes the old copy once the new one is the same", async () => {
  await moveVideosToAppFiles();
  expect(native.writeNative).toHaveBeenCalledTimes(1);
  expect(opfs.removeFile).toHaveBeenCalledExactlyOnceWith("d", "media", "m");
});

it("keeps the old copy, and drops the new one, when the bytes differ", async () => {
  native.writeNative.mockImplementation(async () => {
    stored.set("d/m", new Blob(["vide0"]));
    return true;
  });
  await moveVideosToAppFiles();
  expect(opfs.removeFile).not.toHaveBeenCalled();
  expect(native.removeNative).toHaveBeenCalledWith("d", "m");
});

it("never replaces or removes a different video that is there already", async () => {
  stored.set("d/m", new Blob(["newer video"]));
  await moveVideosToAppFiles();
  expect(native.writeNative).not.toHaveBeenCalled();
  expect(native.removeNative).not.toHaveBeenCalled();
  expect(opfs.removeFile).not.toHaveBeenCalled();
});

it("leaves the old copy of a video the editor opened meanwhile", async () => {
  media.isMediaInUse.mockReturnValueOnce(false).mockReturnValue(true);
  await moveVideosToAppFiles();
  expect(stored.has("d/m")).toBe(true);
  expect(opfs.removeFile).not.toHaveBeenCalled();
});

it("stops on a full phone with everything still in place", async () => {
  native.writeNative.mockRejectedValue(
    new DOMException("", "QuotaExceededError"),
  );
  await moveVideosToAppFiles();
  expect(opfs.removeFile).not.toHaveBeenCalled();
  expect(captureError).not.toHaveBeenCalled();
});

it("does nothing in a browser", async () => {
  app.canWriteNativeMedia.mockReturnValue(false);
  await moveVideosToAppFiles();
  expect(opfs.listAllFiles).not.toHaveBeenCalled();
});
