import { describe, expect, it } from "vite-plus/test";

import { snapClip, steppedTotal } from "./timeline";

describe("snapClip", () => {
  const lines = [0, 10, 40];

  it("locks the start of a clip onto a line nearby", () => {
    expect(snapClip(10.2, 20, lines, 0.38)).toEqual({ start: 10, line: 10 });
  });

  it("locks the end of a clip onto a line nearby", () => {
    expect(snapClip(19.8, 20, lines, 0.38)).toEqual({ start: 20, line: 40 });
  });

  it("takes the edge that is nearer a line when both are", () => {
    expect(snapClip(9.9, 30.5, lines, 0.38)).toEqual({ start: 10, line: 10 });
  });

  it("leaves a clip alone, to a tenth, when no line is near", () => {
    expect(snapClip(14.37, 5, lines, 0.38)).toEqual({
      start: 14.4,
      line: null,
    });
  });

  it("locks onto nothing without lines", () => {
    expect(snapClip(10.01, 5, [], 0.38)).toEqual({ start: 10, line: null });
  });
});

describe("steppedTotal", () => {
  it("is null while the clip is inside the design", () => {
    expect(steppedTotal(60, 55, 5, 600)).toBeNull();
    expect(steppedTotal(60, 60, 5, 600)).toBeNull();
  });

  it("grows in whole steps past the end", () => {
    expect(steppedTotal(60, 60.1, 5, 600)).toBe(65);
    expect(steppedTotal(60, 65, 5, 600)).toBe(65);
    expect(steppedTotal(60, 65.1, 5, 600)).toBe(70);
  });

  it("never grows past the longest a design can be", () => {
    expect(steppedTotal(598, 599, 5, 600)).toBe(600);
  });
});
