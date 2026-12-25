import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("../storage/native-media", () => ({
  findNative: vi.fn().mockResolvedValue(null),
  listNative: vi.fn(),
  removeNative: vi.fn(),
}));
vi.mock("../storage/opfs", () => ({
  listFiles: vi.fn(),
  readFile: vi.fn().mockResolvedValue(null),
  removeFile: vi.fn(),
}));
vi.mock("@/features/file-manager", () => ({ loadPreview: vi.fn() }));

import type { VideoObject } from "../objects/video/video-model";
import { resolveMedia, subscribeMedia } from "./video-media";

const video = {
  mediaId: "gone",
  source: { kind: "local", name: "a.mp4", size: 1, lastModified: 0 },
} as VideoObject;

describe("resolveMedia", () => {
  it("announces a missing video once, however often it is looked for", async () => {
    const heard = vi.fn();
    subscribeMedia(heard);
    await resolveMedia("d", video);
    await resolveMedia("d", video);
    expect(heard).toHaveBeenCalledTimes(1);
  });
});
