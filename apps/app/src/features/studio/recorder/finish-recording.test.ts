import { describe, expect, it } from "vite-plus/test";

import { BlobSink, recordingName } from "./finish-recording";

const bytes = (...values: number[]) => new Uint8Array(values);

describe("BlobSink", () => {
  it("puts the parts together and lets the beginning be written again", async () => {
    const sink = new BlobSink();
    sink.put(bytes(0, 0, 1), 0);
    sink.put(bytes(2, 3), 3);
    sink.put(bytes(9), 1);
    sink.put(bytes(4), 5);
    const blob = sink.toBlob("video/mp4");
    expect(blob.type).toBe("video/mp4");
    expect([...new Uint8Array(await blob.arrayBuffer())]).toEqual([
      0, 9, 1, 2, 3, 4,
    ]);
  });

  it("does not take what it cannot put in place", () => {
    const sink = new BlobSink();
    sink.put(bytes(0, 0), 0);
    sink.put(bytes(1, 1), 2);
    expect(() => sink.put(bytes(5), 2)).toThrow();
    expect(() => sink.put(bytes(5), 9)).toThrow();
  });
});

it("names a recording by when it was made", () => {
  const at = new Date(2026, 0, 5, 9, 3, 7);
  expect(recordingName(at, "video/mp4")).toBe("VID_20260105_090307.mp4");
  expect(recordingName(at, "video/webm")).toBe("VID_20260105_090307.webm");
});
