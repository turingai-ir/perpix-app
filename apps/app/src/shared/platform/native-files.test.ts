import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({
  save: vi.fn(),
  share: vi.fn(),
  stage: vi.fn(),
  writeWork: vi.fn(),
  canWrite: vi.fn(),
  written: [] as string[],
}));

vi.mock("@capacitor/core", () => ({
  registerPlugin: () => ({ save: mocks.save, stage: mocks.stage }),
}));
vi.mock("./index", () => ({ canWriteNativeMedia: mocks.canWrite }));
vi.mock("./native-media", () => ({ writeWork: mocks.writeWork }));
vi.mock("@capacitor/share", () => ({ Share: { share: mocks.share } }));
vi.mock("@capacitor/filesystem", () => ({
  Directory: { Cache: "CACHE" },
  Filesystem: {
    rmdir: async () => {
      throw new Error("Folder does not exist");
    },
    writeFile: async ({ path, data }: { path: string; data: string }) => {
      mocks.written = [data];
      return { uri: `file:///cache/${path}` };
    },
    appendFile: async ({ data }: { data: string }) => {
      mocks.written.push(data);
    },
  },
}));

import { safeFileName, saveNativeFile, shareNativeFile } from "./native-files";

/** Vitest runs in Node, which has no FileReader. */
class NodeFileReader {
  result = "";
  onload?: () => void;
  readAsDataURL(blob: Blob) {
    void blob.arrayBuffer().then((bytes) => {
      this.result = `data:;base64,${Buffer.from(bytes).toString("base64")}`;
      this.onload?.();
    });
  }
}

const bytes = new Uint8Array(2.5 * 1024 * 1024).map((_, i) => i % 251);
const video = new Blob([bytes], { type: "video/mp4" });

beforeEach(() => {
  vi.stubGlobal("FileReader", NodeFileReader);
  mocks.written = [];
  mocks.canWrite.mockReset().mockReturnValue(false);
  mocks.writeWork.mockReset().mockResolvedValue(undefined);
  mocks.stage.mockReset().mockResolvedValue({ uri: "file:///cache/outbox/x" });
  mocks.save.mockReset().mockResolvedValue(undefined);
  mocks.share.mockReset().mockResolvedValue({});
});

describe("native files", () => {
  it("hands the bytes over as they are where the WebView can, and names the file after", async () => {
    mocks.canWrite.mockReturnValue(true);
    expect(await saveNativeFile(video, "a/b.mp4")).toBe("saved");
    expect(mocks.writeWork).toHaveBeenCalledWith(expect.any(String), video);
    const path = mocks.writeWork.mock.calls[0]?.[0];
    expect(mocks.stage).toHaveBeenCalledWith({ path, name: "a-b.mp4" });
    expect(mocks.save).toHaveBeenCalledWith(
      expect.objectContaining({ uri: "file:///cache/outbox/x" }),
    );
    expect(mocks.written).toHaveLength(0);
  });

  it("writes every byte of a large video, in pieces, and saves it", async () => {
    expect(await saveNativeFile(video, "ویدیو.mp4")).toBe("saved");
    expect(mocks.written).toHaveLength(3);
    const whole = Buffer.concat(
      mocks.written.map((part) => Buffer.from(part, "base64")),
    );
    expect(whole.equals(Buffer.from(bytes))).toBe(true);
    expect(mocks.save).toHaveBeenCalledWith({
      uri: "file:///cache/outbox/ویدیو.mp4",
      name: "ویدیو.mp4",
      mimeType: "video/mp4",
    });
  });

  it("opens the share sheet where the phone cannot save", async () => {
    mocks.save.mockRejectedValue(
      Object.assign(new Error("old"), { code: "UNAVAILABLE" }),
    );
    expect(await saveNativeFile(video, "a.mp4")).toBe("handed-over");
    expect(mocks.share).toHaveBeenCalledOnce();
  });

  it("reports a failed save", async () => {
    mocks.save.mockRejectedValue(new Error("full"));
    await expect(saveNativeFile(video, "a.mp4")).rejects.toThrow("full");
  });

  it("tells a file that was shared from a closed sheet", async () => {
    expect(await shareNativeFile(video, "a.mp4")).toBe("handed-over");
  });

  it("takes a closed share sheet as fine and any other error as a failure", async () => {
    mocks.share.mockRejectedValueOnce(new Error("Share canceled"));
    await expect(shareNativeFile(video, "a.mp4")).resolves.toBe("cancelled");
    mocks.share.mockRejectedValueOnce(new Error("broken"));
    await expect(shareNativeFile(video, "a.mp4")).rejects.toThrow("broken");
  });

  it("keeps a design title from leaving its folder", () => {
    expect(safeFileName("../a/b.mp4")).toBe("-a-b.mp4");
    expect(safeFileName("  ")).toBe("perpix");
  });
});
