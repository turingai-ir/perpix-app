import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { fingerprintVideo } from "../services/fingerprint-video";
import { readBytes, toBlob } from "./media-file";

const bytes = new Uint8Array(5 * 1024 * 1024).map((_, index) => index % 251);
const native = {
  url: "https://app.test/_perpix_media_/d/m",
  size: bytes.length,
};

const serve = () =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async (address: string) => {
      const { searchParams } = new URL(address);
      const [start, end] = ["start", "end"].map((name) =>
        Number(searchParams.get(name)),
      );
      return new Response(bytes.slice(start, end));
    }),
  );

afterEach(() => vi.unstubAllGlobals());

describe("media file", () => {
  it("reads the same bytes from a blob and from the app's files", async () => {
    serve();
    const fromBlob = await readBytes(new Blob([bytes]), 10, 20);
    const fromApp = await readBytes(native, 10, 20);
    expect(new Uint8Array(fromApp)).toEqual(new Uint8Array(fromBlob));
    expect(fromApp.byteLength).toBe(10);
  });

  it("gives a video one fingerprint wherever it is kept", async () => {
    serve();
    expect(await fingerprintVideo(native)).toBe(
      await fingerprintVideo(new Blob([bytes])),
    );
  });

  it("hands over the whole file when it is needed", async () => {
    serve();
    expect((await toBlob(native)).size).toBe(bytes.length);
  });

  it("fails when the file is gone, instead of reading an error as a video", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 404 }));
    await expect(readBytes(native, 0, 1)).rejects.toThrow("404");
  });
});
