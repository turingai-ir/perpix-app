import { describe, expect, it } from "vite-plus/test";

import { refineMask } from "./refine-mask";

const mask = (rows: number[][]) => ({
  data: Uint8Array.from(rows.flat()),
  width: rows[0].length,
  height: rows.length,
});
const none = { threshold: 0.5, softness: 0.01, grow: 0, feather: 0 };

describe("refineMask", () => {
  it("keeps the size of the mask", () => {
    const out = refineMask(
      mask([
        [0, 255, 0],
        [0, 255, 0],
      ]),
      none,
    );
    expect([out.width, out.height, out.data.length]).toEqual([3, 2, 6]);
  });

  it("counts a pixel below a half as the subject when the threshold is lower", () => {
    const low = { ...none, threshold: 0.3 };
    expect(refineMask(mask([[100]]), low).data[0]).toBe(255);
    expect(refineMask(mask([[100]]), none).data[0]).toBe(0);
  });

  it("grows the subject by the given pixels", () => {
    const out = refineMask(mask([[0, 0, 255, 0, 0]]), { ...none, grow: 1 });
    expect([...out.data]).toEqual([0, 255, 255, 255, 0]);
  });

  it("softens the edge without moving the middle of a wide subject", () => {
    const row = [0, 0, 0, 255, 255, 255, 255, 255, 0, 0, 0];
    const out = refineMask(mask([row]), { ...none, feather: 1 });
    expect(out.data[5]).toBe(255);
    expect(out.data[2]).toBeGreaterThan(0);
    expect(out.data[2]).toBeLessThan(255);
  });

  it("leaves an empty mask empty", () => {
    const out = refineMask(
      mask([
        [0, 0],
        [0, 0],
      ]),
    );
    expect([...out.data]).toEqual([0, 0, 0, 0]);
  });
});
