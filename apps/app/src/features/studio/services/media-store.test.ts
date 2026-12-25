import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const native = vi.hoisted(() => ({
  writeNative: vi.fn(),
  removeNative: vi.fn(),
}));
const opfs = vi.hoisted(() => ({
  writeFileFromPage: vi.fn(),
  removeFile: vi.fn(),
}));
vi.mock("../storage/native-media", () => native);
vi.mock("../storage/opfs", () => opfs);
vi.mock("@/shared/lib/observability", () => ({ captureError: vi.fn() }));

import { MediaStorageFull, mediaKey, memory, saveMedia } from "./media-store";

const file = new Blob(["video"]);
const key = mediaKey("d", "m");

beforeEach(() => {
  vi.resetAllMocks();
  memory.clear();
  native.removeNative.mockResolvedValue(undefined);
  opfs.removeFile.mockResolvedValue(undefined);
});

describe("saveMedia", () => {
  it("keeps a video in OPFS in a browser, and lets the picked file go", async () => {
    native.writeNative.mockResolvedValue(false);
    expect(await saveMedia("d", "m", file)).toBe(true);
    expect(opfs.writeFileFromPage).toHaveBeenCalledWith(
      "d",
      "media",
      "m",
      file,
    );
    expect(memory.has(key)).toBe(false);
  });

  it("holds the picked file for the visit when the browser keeps nothing", async () => {
    native.writeNative.mockResolvedValue(false);
    opfs.writeFileFromPage.mockRejectedValue(new Error("private window"));
    expect(await saveMedia("d", "m", file)).toBe(false);
    expect(memory.get(key)).toBe(file);
  });

  it("keeps a video in the app's own files, and drops an older copy in OPFS", async () => {
    native.writeNative.mockResolvedValue(true);
    expect(await saveMedia("d", "m", file)).toBe(true);
    expect(native.writeNative).toHaveBeenCalledWith("d", "m", file);
    expect(opfs.writeFileFromPage).not.toHaveBeenCalled();
    expect(opfs.removeFile).toHaveBeenCalledWith("d", "media", "m");
    expect(memory.has(key)).toBe(false);
  });

  it("goes to OPFS when the app's files fail, leaving no older copy to be found first", async () => {
    native.writeNative.mockRejectedValue(new Error("disk"));
    expect(await saveMedia("d", "m", file)).toBe(true);
    expect(native.removeNative).toHaveBeenCalledWith("d", "m");
    expect(opfs.writeFileFromPage).toHaveBeenCalled();
  });

  it("says so when the phone is full, and does not try OPFS on the same disk", async () => {
    native.writeNative.mockRejectedValue(
      new DOMException("", "QuotaExceededError"),
    );
    await expect(saveMedia("d", "m", file)).rejects.toBeInstanceOf(
      MediaStorageFull,
    );
    expect(opfs.writeFileFromPage).not.toHaveBeenCalled();
  });
});
