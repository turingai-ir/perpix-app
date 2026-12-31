import { describe, expect, it } from "vite-plus/test";
import { layoutPage, pageMetrics } from "../page-layout";
import { REFERENCE_TEMPLATES } from "../references";
import type { CaptionTemplate } from "../template";

/** A template with round numbers, so the expected positions can be worked out by hand. */
const template = (patch: {
  align?: "center" | "left" | "right";
  maxWidth?: number;
  anchor?: "top" | "middle" | "bottom";
  box?: boolean;
}): CaptionTemplate => {
  const base = REFERENCE_TEMPLATES.style_01!.template;
  return {
    ...base,
    base: {
      ...base.base,
      font: { ...base.base.font, size: 100 },
      text: {
        ...base.base.text,
        lineHeight: 1.2,
        align: patch.align ?? "center",
      },
    },
    layout: {
      ...base.layout,
      anchor: patch.anchor ?? "bottom",
      offset: 0.1,
      maxWidth: patch.maxWidth ?? 1,
      safeZone: "none",
    },
    box: {
      ...base.box,
      enabled: patch.box ?? false,
      padding: 20,
    },
  };
};

const WIDTH = 1080;
const HEIGHT = 1080;

describe("pageMetrics", () => {
  it("scales sizes from the reference frame height", () => {
    const metrics = pageMetrics(template({}), 540);
    expect(metrics.scale).toBe(0.5);
    expect(metrics.fontSize).toBe(50);
    expect(metrics.lineHeight).toBe(60);
  });

  it("pads only when there is a box", () => {
    expect(pageMetrics(template({}), HEIGHT).padding).toBe(0);
    expect(pageMetrics(template({ box: true }), HEIGHT).padding).toBe(20);
  });
});

describe("layoutPage", () => {
  it("puts the words of one row side by side around the middle", () => {
    const layout = layoutPage({
      template: template({}),
      texts: ["a", "b"],
      widths: [200, 300],
      direction: "ltr",
      width: WIDTH,
      height: HEIGHT,
    });
    // 200 + a space of 28 + 300, centred on 0.
    expect(layout.blockWidth).toBe(528);
    expect(layout.blockHeight).toBe(120);
    expect(layout.rows).toHaveLength(1);
    expect(layout.words[0]).toEqual({ row: 0, restX: -164 });
    expect(layout.words[1]).toEqual({ row: 0, restX: 114 });
    expect(layout.rows[0]?.restY).toBe(0);
  });

  it("starts a new row when the next word would not fit", () => {
    const layout = layoutPage({
      template: template({ maxWidth: 0.6 }),
      texts: ["a", "b"],
      widths: [600, 600],
      direction: "ltr",
      width: WIDTH,
      height: HEIGHT,
    });
    expect(layout.rows.map((row) => row.indices)).toEqual([[0], [1]]);
    expect(layout.blockHeight).toBe(240);
    expect(layout.rows.map((row) => row.restY)).toEqual([-60, 60]);
  });

  it("places the first word of a right-to-left page on the right", () => {
    const layout = layoutPage({
      template: template({}),
      texts: ["سلام", "دنیا"],
      widths: [200, 300],
      direction: "rtl",
      width: WIDTH,
      height: HEIGHT,
    });
    expect(layout.words[0]?.restX).toBe(164);
    expect(layout.words[1]?.restX).toBe(-114);
    expect(layout.rows[0]?.order).toEqual([1, 0]);
  });

  it("aligns a short row to the side the template asks for", () => {
    const input = {
      texts: ["a", "b", "c"],
      widths: [600, 600, 200],
      direction: "ltr" as const,
      width: WIDTH,
      height: HEIGHT,
    };
    const left = layoutPage({
      ...input,
      template: template({ align: "left", maxWidth: 0.6 }),
    });
    const right = layoutPage({
      ...input,
      template: template({ align: "right", maxWidth: 0.6 }),
    });
    // Row 2 holds "c" (200 wide) in a block 600 wide.
    expect(left.words[2]?.restX).toBe(-300 + 100);
    expect(right.words[2]?.restX).toBe(-300 + 400 + 100);
  });

  it("sits the block above the bottom edge by the template's offset", () => {
    const layout = layoutPage({
      template: template({ anchor: "bottom" }),
      texts: ["a"],
      widths: [100],
      direction: "ltr",
      width: WIDTH,
      height: HEIGHT,
    });
    // 1080 - 10% - half of the 120 high block.
    expect(layout.centerY).toBe(1080 - 108 - 60);
    expect(layout.centerX).toBe(540);
  });

  it("adds the box padding around the block and makes room for it", () => {
    const layout = layoutPage({
      template: template({ box: true }),
      texts: ["a"],
      widths: [100],
      direction: "ltr",
      width: WIDTH,
      height: HEIGHT,
    });
    expect(layout.boxWidth).toBe(140);
    expect(layout.boxHeight).toBe(160);
    expect(layout.halfBox).toBe(80);
  });

  it("keeps the block inside the safe zone of a reels frame", () => {
    const base = template({ anchor: "bottom" });
    const reels: CaptionTemplate = {
      ...base,
      layout: { ...base.layout, safeZone: "reels", offset: 0 },
    };
    const layout = layoutPage({
      template: reels,
      texts: ["a"],
      widths: [100],
      direction: "ltr",
      width: 1080,
      height: 1920,
    });
    const scale = 1920 / 1080;
    const halfBox = (100 * 1.2 * scale) / 2;
    // The bottom 35% is covered by the app's own controls.
    expect(layout.centerY).toBeCloseTo(1920 * 0.65 - halfBox, 5);
    // Right edge holds Reels/TikTok buttons (16%), left edge is 6%, shifting center left by 5%.
    expect(layout.centerX).toBeCloseTo(1080 * 0.45, 5);
  });

  it("does not apply portrait reels safe margins on landscape frames", () => {
    const base = template({ anchor: "bottom" });
    const reels: CaptionTemplate = {
      ...base,
      layout: { ...base.layout, safeZone: "reels", offset: 0.1 },
    };
    const layout = layoutPage({
      template: reels,
      texts: ["a"],
      widths: [100],
      direction: "ltr",
      width: 1920,
      height: 1080,
    });
    expect(layout.centerX).toBeCloseTo(1920 / 2, 5);
    expect(layout.centerY).toBeGreaterThan(1080 * 0.7);
  });

  it("rebalances wrapped lines to avoid a lonely single-word last line", () => {
    const base = template({ maxWidth: 0.5 });
    const layout = layoutPage({
      template: base,
      texts: ["one", "two", "three", "four", "five"],
      widths: [100, 100, 100, 100, 100],
      direction: "ltr",
      width: 1000,
      height: 1080,
    });
    expect(layout.rows.map((r) => r.indices.length)).toEqual([3, 2]);
  });
});
