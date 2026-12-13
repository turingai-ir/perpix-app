import { describe, expect, it } from "vite-plus/test";

import {
  decodeTrack,
  encodeTrack,
  maskAt,
  type MatteTrack,
} from "./matte-track";

const track = (): MatteTrack => ({
  fps: 10,
  width: 2,
  height: 2,
  count: 3,
  data: Uint8Array.from([0, 0, 0, 0, 100, 100, 100, 100, 200, 200, 200, 200]),
});

describe("matte track", () => {
  it("survives being written and read", () => {
    const back = decodeTrack(encodeTrack(track()));
    expect(back).toMatchObject({ fps: 10, width: 2, height: 2, count: 3 });
    expect([...back!.data]).toEqual([...track().data]);
  });

  it("refuses a buffer of another version or of the wrong length", () => {
    const bytes = encodeTrack(track());
    expect(decodeTrack(bytes.subarray(0, bytes.length - 1))).toBeNull();
    const other = bytes.slice();
    new DataView(other.buffer).setUint32(0, 99, true);
    expect(decodeTrack(other)).toBeNull();
    expect(decodeTrack(new Uint8Array(4))).toBeNull();
  });

  it("gives the stored mask at a stored time", () => {
    expect([...maskAt(track(), 0.1).data]).toEqual([100, 100, 100, 100]);
  });

  it("mixes the two neighbours in between", () => {
    expect(maskAt(track(), 0.05).data[0]).toBe(50);
    expect(maskAt(track(), 0.15).data[0]).toBe(150);
  });

  it("holds the first and last mask outside the video", () => {
    expect(maskAt(track(), -1).data[0]).toBe(0);
    expect(maskAt(track(), 99).data[0]).toBe(200);
  });
});
