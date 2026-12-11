import { describe, expect, it } from "vite-plus/test";
import { withAlpha } from "../colors";
import {
  prepareDecoration,
  type DecorationGeometry,
} from "../decoration-commands";
import type { Command } from "../display-list";
import type { Decoration } from "../template";

const geometry = (
  patch: Partial<DecorationGeometry> = {},
): DecorationGeometry => ({
  startMs: 1000,
  w: 200,
  h: 100,
  rtl: false,
  scale: 1,
  hasChars: false,
  seedIndex: 0,
  text: {
    text: "سلام",
    font: "700 100px Test",
    lineHeight: 100,
    direction: "rtl",
  },
  ...patch,
});

const decoration = (patch: Partial<Decoration>): Decoration => ({
  kind: "pill",
  select: { roles: [], states: ["active"] },
  color: "#ff0000",
  size: 10,
  radius: 8,
  reveal: "fade",
  count: 3,
  ...patch,
});

const draw = (
  patch: Partial<Decoration>,
  on: boolean,
  progress: number,
  g: Partial<DecorationGeometry> = {},
  timeMs = 1200,
): Command[] => {
  const prepared = prepareDecoration(decoration(patch), geometry(g));
  if (!prepared) throw new Error("nothing to draw");
  return prepared.draw(on, progress, timeMs);
};

describe("prepareDecoration", () => {
  it("has nothing to draw for the progress bar, which the page draws itself", () => {
    expect(
      prepareDecoration(decoration({ kind: "progress" }), geometry()),
    ).toBeNull();
  });

  it("cannot copy a word whose letters move on their own", () => {
    for (const kind of ["wipe", "shine"] as const) {
      expect(
        prepareDecoration(decoration({ kind }), geometry({ hasChars: true })),
      ).toBeNull();
    }
  });

  it("puts each decoration under the text or over it", () => {
    const layerOf = (kind: Decoration["kind"]) =>
      prepareDecoration(decoration({ kind }), geometry())?.layer;
    expect(
      ["pill", "marker", "underline", "frame", "circle", "squiggle"].map(
        (kind) => layerOf(kind as Decoration["kind"]),
      ),
    ).toEqual(Array(6).fill("behind"));
    expect(
      ["strike", "wipe", "shine", "sparkle"].map((kind) =>
        layerOf(kind as Decoration["kind"]),
      ),
    ).toEqual(Array(4).fill("above"));
  });
});

describe("rectangles", () => {
  it("fades a pill in by its opacity", () => {
    expect(draw({ kind: "pill" }, true, 0.4)).toEqual([
      { op: "push", x: -110, y: -55, offsetX: 0, opacity: 0.4 },
      { op: "rect", width: 220, height: 110, radius: 8, fill: "#ff0000" },
      { op: "pop" },
    ]);
    expect(draw({ kind: "pill" }, false, 0.4)[0]).toMatchObject({ opacity: 0 });
  });

  it("grows a swept pill from the first letter, which is on the right for Persian", () => {
    const [push, rect] = draw({ kind: "pill", reveal: "sweep" }, true, 0.5, {
      rtl: true,
    });
    expect(push).toMatchObject({ opacity: 1, offsetX: 110 - 220 });
    expect(rect).toMatchObject({ width: 110 });
    const [, ltr] = draw({ kind: "pill", reveal: "sweep" }, true, 0.5);
    expect(ltr).toMatchObject({ width: 110 });
  });

  it("scales the thickness of an underline with the frame and keeps it at least 1px", () => {
    const [, rect] = draw({ kind: "underline", size: 0.2 }, true, 1);
    expect(rect).toMatchObject({ height: 1, width: 200, radius: 0.5 });
  });
});

describe("outlines", () => {
  it("draws a frame along its length when swept", () => {
    const length = 2 * (200 + 100 + 2 * 18 + 2 * 8);
    const [push, rect] = draw({ kind: "frame", reveal: "sweep" }, true, 0.25);
    expect(push).toMatchObject({ opacity: 1 });
    expect(rect).toMatchObject({
      op: "rect",
      stroke: {
        color: "#ff0000",
        width: 10,
        join: "round",
        dash: [length, length],
        dashOffset: length * 0.75,
      },
    });
    expect(rect).not.toHaveProperty("fill");
  });

  it("tilts the circle a little around the word", () => {
    const [push, ellipse] = draw({ kind: "circle" }, true, 1);
    expect(push).toMatchObject({ rotation: -3, opacity: 1 });
    expect(ellipse).toMatchObject({ radiusX: 130, radiusY: 62 });
  });

  it("clips the squiggle to the part drawn so far", () => {
    const [push, line] = draw({ kind: "squiggle", reveal: "sweep" }, true, 0.5);
    // Amplitude is 9; the clip is half of w + 2 * amplitude, from the left edge.
    expect(push).toMatchObject({
      opacity: 1,
      clip: { x: -100 - 9, y: -100, width: (200 + 18) * 0.5, height: 300 },
    });
    expect(line?.op).toBe("polyline");
    const [rtl] = draw({ kind: "squiggle", reveal: "sweep" }, true, 0.5, {
      rtl: true,
    });
    expect(rtl).toMatchObject({ clip: { x: 100 + 9 - 109 } });
  });
});

describe("copies of the word", () => {
  it("uncovers the copy as the word is spoken, from the right for Persian", () => {
    const commands = draw({ kind: "wipe" }, true, 0.25, { rtl: true });
    expect(commands[0]).toEqual({
      op: "push",
      x: -100,
      y: -50,
      clip: { x: 200 - 50, y: 0, width: 50, height: 100 },
    });
    expect(commands[1]).toMatchObject({
      op: "text",
      text: "سلام",
      fill: "#ff0000",
      direction: "rtl",
    });
    expect(draw({ kind: "wipe" }, false, 1)[0]).toMatchObject({
      clip: { width: 0 },
    });
  });

  it("sweeps a band of light across the word and hides it when done", () => {
    const [push, text] = draw({ kind: "shine" }, true, 0.5);
    expect(push).toMatchObject({ x: -100, y: -50, opacity: 1 });
    const band = 120;
    const start = -band + 0.5 * (200 + band);
    expect(text).toMatchObject({
      fill: {
        kind: "linear",
        from: { x: start, y: 0 },
        to: { x: start + band, y: 0 },
        stops: [
          [0, withAlpha("#ff0000", 0)],
          [0.5, "#ff0000"],
          [1, withAlpha("#ff0000", 0)],
        ],
      },
    });
    expect(draw({ kind: "shine" }, true, 1)[0]).toMatchObject({ opacity: 0 });
  });
});

describe("sparkle", () => {
  const stars = (timeMs: number, on = true) =>
    draw({ kind: "sparkle", count: 2 }, on, 1, {}, timeMs).filter(
      (command) => command.op === "push",
    );

  it("throws as many stars as asked, each living 650 ms after its own delay", () => {
    expect(stars(1000)).toHaveLength(2);
    // At the start nothing is alive yet.
    expect(
      stars(1000).map((star) => (star as { opacity: number }).opacity),
    ).toEqual([0, 0]);
    const mid = stars(1000 + 325);
    expect(mid[0]).toMatchObject({ opacity: 1, rotation: 60 });
    expect((mid[0] as { scaleX: number }).scaleX).toBeCloseTo(1);
    // The second star starts 45 ms later.
    expect((mid[1] as { rotation: number }).rotation).toBeCloseTo(
      ((325 - 45) / 650) * 120,
    );
  });

  it("shows no stars while the word is not in a state it asked for", () => {
    expect(
      stars(1325, false).map((star) => (star as { opacity: number }).opacity),
    ).toEqual([0, 0]);
  });

  it("is the same for the same word every time", () => {
    expect(draw({ kind: "sparkle" }, true, 1, { seedIndex: 4 })).toEqual(
      draw({ kind: "sparkle" }, true, 1, { seedIndex: 4 }),
    );
    expect(draw({ kind: "sparkle" }, true, 1, { seedIndex: 4 })).not.toEqual(
      draw({ kind: "sparkle" }, true, 1, { seedIndex: 5 }),
    );
  });
});
