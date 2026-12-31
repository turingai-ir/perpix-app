import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";
import { clearCanvasPool, executeCommands } from "../canvas-executor";
import type { Command, TextLook } from "../display-list";

/** A context that writes down what it is asked to do, and every value it is given. */
const recorder = (withFilter = true) => {
  const log: string[] = [];
  const target: Record<string, unknown> = { globalAlpha: 1 };
  if (withFilter) target.filter = "none";
  const ctx = new Proxy(target, {
    get(_, key: string) {
      if (key in target) return target[key];
      if (key === "getTransform") return () => ({ a: 1, b: 0, c: 0, d: 1 });
      return (...args: unknown[]) => {
        log.push(
          `${key}(${args.map((a) => (typeof a === "object" ? "obj" : a)).join(",")})`,
        );
      };
    },
    set(_, key: string, value: unknown) {
      target[key] = value;
      if (key !== "globalAlpha") log.push(`${key}=${String(value)}`);
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, log, target };
};

const look = (patch: Partial<TextLook> = {}): TextLook => ({
  font: "700 40px Test",
  lineHeight: 40,
  direction: "rtl",
  fill: "#ffffff",
  shadowOnStroke: false,
  ...patch,
});

describe("executeCommands", () => {
  beforeEach(clearCanvasPool);
  afterEach(() => vi.unstubAllGlobals());

  it("applies a group's transform in the order translate, rotate, skew, scale, offset", () => {
    const { ctx, log } = recorder();
    executeCommands(ctx, [
      {
        op: "push",
        x: 10,
        y: 20,
        rotation: 90,
        skewX: 0.5,
        scaleX: 2,
        scaleY: 3,
        offsetX: 4,
        offsetY: 5,
      },
      { op: "pop" },
    ]);
    expect(log).toEqual([
      "save()",
      "translate(10,20)",
      `rotate(${Math.PI / 2})`,
      "transform(1,0,0.5,1,0,0)",
      "scale(2,3)",
      "translate(-4,-5)",
      "restore()",
    ]);
  });

  it("multiplies the opacity of nested groups", () => {
    const { ctx, target } = recorder();
    const seen: number[] = [];
    const commands: Command[] = [
      { op: "push", opacity: 0.5 },
      { op: "push", opacity: 0.5 },
      { op: "rect", width: 1, height: 1, fill: "#fff" },
      { op: "pop" },
      { op: "pop" },
    ];
    Object.defineProperty(target, "fill", {
      value: () => seen.push(target.globalAlpha as number),
    });
    executeCommands(ctx, commands);
    expect(seen).toEqual([0.25]);
  });

  it("skips everything inside a group that is fully transparent", () => {
    const { ctx, log } = recorder();
    executeCommands(ctx, [
      { op: "push", opacity: 0 },
      { op: "push" },
      { op: "rect", width: 10, height: 10, fill: "#fff" },
      { op: "pop" },
      { op: "pop" },
      { op: "rect", width: 5, height: 5, fill: "#000" },
    ]);
    expect(log.filter((entry) => entry.startsWith("rect"))).toEqual([
      "rect(0,0,5,5)",
    ]);
    expect(log).not.toContain("save()");
  });

  it("clips what a group draws and lifts the clip at its end", () => {
    const { ctx, log } = recorder();
    executeCommands(ctx, [
      { op: "push", clip: { x: 1, y: 2, width: 3, height: 4 } },
      { op: "pop" },
    ]);
    expect(log).toEqual([
      "save()",
      "translate(0,0)",
      "save()",
      "beginPath()",
      "rect(1,2,3,4)",
      "clip()",
      "restore()",
      "restore()",
    ]);
  });

  it("draws the outline of a word before its fill, and casts the shadow from the fill only", () => {
    const { ctx, log } = recorder();
    executeCommands(ctx, [
      {
        op: "text",
        text: "سلام",
        ...look({
          stroke: { color: "#000000", width: 6, join: "round" },
          shadow: { color: "#111111", blur: 8, offsetX: 1, offsetY: 2 },
        }),
      },
    ]);
    const stroke = log.findIndex((entry) => entry.startsWith("strokeText"));
    const fill = log.findIndex((entry) => entry.startsWith("fillText"));
    expect(stroke).toBeGreaterThan(-1);
    expect(fill).toBeGreaterThan(stroke);
    // Before the outline the shadow is switched off; before the fill it is on.
    const before = log.slice(0, stroke);
    expect(before.at(-1)).toBe("shadowOffsetY=0");
    expect(log.slice(stroke, fill)).toContain("shadowColor=#111111");
    expect(log).toContain("direction=rtl");
    expect(log).toContain("font=700 40px Test");
  });

  it("places each line of a text a line height further down", () => {
    const { ctx, log } = recorder();
    executeCommands(ctx, [{ op: "text", text: "a\nb", ...look() }]);
    expect(log.filter((entry) => entry.startsWith("fillText"))).toEqual([
      "fillText(a,0,20)",
      "fillText(b,0,60)",
    ]);
  });

  it("draws a blurred group on a picture of its own and lays that on the canvas with a blur", () => {
    const inner = recorder();
    class FakeCanvas {
      constructor(
        public width: number,
        public height: number,
      ) {}
      getContext() {
        return inner.ctx;
      }
    }
    vi.stubGlobal("OffscreenCanvas", FakeCanvas);
    vi.stubGlobal("document", undefined);
    const outer = recorder();
    executeCommands(outer.ctx, [
      {
        op: "push",
        blur: { radius: 6, bounds: { x: -10, y: -20, width: 100, height: 50 } },
      },
      { op: "rect", width: 5, height: 5, fill: "#fff" },
      { op: "pop" },
    ]);
    expect(inner.log).toContain("setTransform(1,0,0,1,10,20)");
    expect(inner.log).toContain("rect(0,0,5,5)");
    expect(outer.log).not.toContain("rect(0,0,5,5)");
    const draw = outer.log.findIndex((entry) => entry.startsWith("drawImage"));
    expect(outer.log[draw - 1]).toBe("filter=blur(6px)");
    expect(outer.log[draw]).toBe("drawImage(obj,-10,-20,100,50)");
    expect(outer.log[draw + 1]).toBe("filter=none");
  });
  it("blurs by shrinking the picture when the context has no filter", () => {
    const inner = recorder();
    class FakeCanvas {
      constructor(
        public width: number,
        public height: number,
      ) {}
      getContext() {
        return inner.ctx;
      }
    }
    vi.stubGlobal("OffscreenCanvas", FakeCanvas);
    vi.stubGlobal("document", undefined);
    const outer = recorder(false);
    executeCommands(outer.ctx, [
      {
        op: "push",
        blur: { radius: 6, bounds: { x: -10, y: -20, width: 100, height: 50 } },
      },
      { op: "rect", width: 5, height: 5, fill: "#fff" },
      { op: "pop" },
    ]);
    expect(inner.log).toContain("setTransform(1,0,0,1,10,20)");
    expect(inner.log).toContain("rect(0,0,5,5)");
    expect(outer.log).not.toContain("rect(0,0,5,5)");
    expect(outer.log.some((entry) => entry.startsWith("filter"))).toBe(false);
    const draw = outer.log.findIndex((entry) => entry.startsWith("drawImage"));
    expect(outer.log[draw]).toBe("drawImage(obj,-10,-20,100,50)");
  });

  it("asks the host to draw the subject where a cutout stands, and not inside a hidden group", () => {
    const { ctx } = recorder();
    const asked: string[] = [];
    const cutout = (_: unknown, source: string) => asked.push(source);

    executeCommands(
      ctx,
      [
        { op: "rect", width: 5, height: 5, fill: "#fff" },
        { op: "cutout", source: "clip-1" },
        { op: "push", opacity: 0 },
        { op: "cutout", source: "hidden" },
        { op: "pop" },
      ],
      { cutout },
    );
    executeCommands(ctx, [{ op: "cutout", source: "no host" }]);

    expect(asked).toEqual(["clip-1"]);
  });
});
