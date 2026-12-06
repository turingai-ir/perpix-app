import { describe, expect, it } from "vite-plus/test";

import { retimeWithOffset } from "./offset-clip";

const clip = { start: 2, duration: 4, offset: 1 };

describe("retimeWithOffset", () => {
  it("trimming the start moves the offset so the picture at a time stays", () => {
    const next = retimeWithOffset(clip, { start: 3, duration: 3 }, 10);
    expect(next).toEqual({ start: 3, duration: 3, offset: 2 });
  });

  it("an end cannot be pulled past what there is to play", () => {
    const next = retimeWithOffset(clip, { start: 2, duration: 20 }, 10);
    expect(next.offset + next.duration).toBe(10);
  });

  it("with no limit the end goes where it is pulled", () => {
    const next = retimeWithOffset(clip, { start: 2, duration: 20 }, Infinity);
    expect(next).toEqual({ start: 2, duration: 20, offset: 1 });
  });
});
