import { describe, expect, it } from "vite-plus/test";
import { fadeStrips } from "../gap-fade";
import { layoutPage, splitAroundGap, type PageGap } from "../page-layout";
import { buildScene } from "../page-scene";
import { REFERENCE_TEMPLATES } from "../references";
import { gapMoved } from "../renderer";
import type { CaptionTemplate } from "../template";
import type { CaptionPage } from "../words";

const template = (): CaptionTemplate => {
  const base = REFERENCE_TEMPLATES.style_01!.template;
  return {
    ...base,
    base: {
      ...base.base,
      font: { ...base.base.font, size: 100 },
      text: { ...base.base.text, lineHeight: 1.2, align: "center" },
    },
    layout: {
      ...base.layout,
      anchor: "bottom",
      offset: 0.1,
      maxWidth: 1,
      safeZone: "none",
    },
    box: { ...base.box, enabled: false, padding: 20 },
    roleRules: [],
  };
};

const input = (
  widths: number[],
  gap: PageGap | null,
  direction: "ltr" | "rtl" = "ltr",
) => ({
  template: template(),
  texts: widths.map((_, i) => (direction === "rtl" ? "سلام" : `w${i}`)),
  widths,
  direction,
  width: 1080,
  height: 1080,
  gap,
});

/** Where each word's left and right edge is, from the middle of the frame. */
const spans = (layout: ReturnType<typeof layoutPage>, widths: number[]) =>
  layout.words.map(({ restX }, i) => {
    const mid = restX + layout.centerX - 540;
    return [mid - widths[i]! / 2, mid + widths[i]! / 2] as const;
  });

describe("splitAroundGap", () => {
  it("balances the two sides", () => {
    expect(splitAroundGap([100, 100, 100, 100], 10, 500, 500)).toBe(2);
  });
  it("moves words to the side with room", () => {
    expect(splitAroundGap([100, 100, 100], 10, 100, 500)).toBe(1);
    expect(splitAroundGap([100, 100], 10, 0, 500)).toBe(0);
  });
  it("is null when a word fits neither side", () => {
    expect(splitAroundGap([300], 10, 200, 200)).toBeNull();
  });
});

describe("layoutPage with a gap", () => {
  it("is the same as before without a gap", () => {
    const plain = layoutPage(input([200, 300], null));
    expect(plain.gap).toBeNull();
    expect(plain.gapFits).toBe(true);
    expect(plain.words[0]).toEqual({ row: 0, restX: -164 });
    expect(plain.centerX).toBe(540);
  });

  it("puts the first of two words left of the gap and the second right of it", () => {
    const widths = [150, 150];
    const layout = layoutPage(input(widths, { x: 540, width: 300 }));
    const [a, b] = spans(layout, widths);
    expect(layout.gapFits).toBe(true);
    expect(layout.rows).toHaveLength(1);
    expect(a![1]).toBeLessThanOrEqual(-150 + 0.001);
    expect(b![0]).toBeGreaterThanOrEqual(150 - 0.001);
  });

  it("keeps three words or more together on one side, in reading order", () => {
    const widths = [150, 150, 150, 150];
    const layout = layoutPage(input(widths, { x: 540, width: 300 }));
    const all = spans(layout, widths);
    const sides = new Set(
      all.map(([lo]) => (lo >= 150 - 0.001 ? "right" : "left")),
    );
    expect(layout.gapFits).toBe(true);
    expect(sides.size).toBe(1);
    const rowOf = layout.words.map(({ row }) => row);
    expect([...rowOf].sort((x, y) => x - y)).toEqual(rowOf);
  });

  it("keeps the side a page was set on while the other side has little more room", () => {
    const widths = [150, 150, 150, 150];
    const first = layoutPage(input(widths, { x: 500, width: 300 }));
    expect(first.gap?.prefer).toBe("right");
    // The subject drifts, so the left side now has a bit more room; the page stays right.
    const moved = layoutPage(
      input(widths, { x: 580, width: 300, prefer: first.gap?.prefer }),
    );
    expect(moved.gap?.prefer).toBe("right");
    // Far more room on the left: it may move.
    const far = layoutPage(
      input(widths, { x: 900, width: 200, prefer: "right" }),
    );
    expect(far.gap?.prefer).toBe("left");
  });

  it("puts the first words on the right in a right-to-left page", () => {
    const widths = [200, 200];
    const layout = layoutPage(input(widths, { x: 540, width: 300 }, "rtl"));
    const [first, second] = spans(layout, widths);
    expect(first![0]).toBeGreaterThanOrEqual(150 - 0.001);
    expect(second![1]).toBeLessThanOrEqual(-150 + 0.001);
  });

  it("never lets a word reach into an off-centre gap", () => {
    const widths = [250, 250, 250, 250];
    const layout = layoutPage(input(widths, { x: 800, width: 200 }));
    for (const [lo, hi] of spans(layout, widths)) {
      const overlaps = hi > 260 + 0.001 && lo < 460 - 0.001;
      expect(overlaps).toBe(false);
    }
  });

  it("wraps into rows when the sides are too narrow for one", () => {
    const widths = [280, 280, 280, 280];
    const layout = layoutPage(input(widths, { x: 540, width: 400 }));
    expect(layout.rows.length).toBeGreaterThan(1);
    expect(layout.gapFits).toBe(true);
    for (const [lo, hi] of spans(layout, widths)) {
      expect(hi <= -199.999 || lo >= 199.999).toBe(true);
    }
  });

  it("says when a word is wider than the room beside the gap", () => {
    const layout = layoutPage(input([600], { x: 540, width: 400 }));
    expect(layout.gapFits).toBe(false);
  });

  it("fades a twentieth of the text next to the gap", () => {
    const layout = layoutPage(
      input([200, 200, 200, 200], { x: 540, width: 300 }),
    );
    expect(layout.gapFade).toBeCloseTo((layout.blockWidth - 300) * 0.05);
  });
});

describe("fadeStrips", () => {
  it("fades toward each edge of the gap", () => {
    expect(fadeStrips({ left: 400, right: 600, fade: 40 })).toEqual([
      { clear: 360, gone: 400 },
      { clear: 640, gone: 600 },
    ]);
    expect(fadeStrips({ left: 400, right: 600, fade: 0 })).toEqual([]);
  });
});

describe("gapMoved", () => {
  it("holds a layout until the gap has moved a good way", () => {
    const gap = { x: 500, width: 200 };
    expect(gapMoved(gap, { x: 504, width: 203 })).toBe(false);
    expect(gapMoved(gap, { x: 510, width: 200 })).toBe(true);
    expect(gapMoved(gap, null)).toBe(true);
    expect(gapMoved(null, null)).toBe(false);
  });
});

describe("buildScene with a gap", () => {
  const word = (text: string, i: number) => ({
    text,
    startMs: i * 100,
    endMs: i * 100 + 100,
  });
  const page = {
    words: ["one", "two", "three"].map(word),
  } as unknown as CaptionPage;
  /** A letter is as wide as the font is high. */
  const sized = (perLetter: number) => (text: string, font: string) =>
    text.length *
    perLetter *
    (Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1]) / 100);
  const measure = sized(100);

  it("lays out around the gap", () => {
    const scene = buildScene(template(), page, 1080, 1080, measure, {
      x: 540,
      width: 200,
    });
    expect(scene.layout.gap).toMatchObject({ x: 540, width: 200 });
  });

  it("sets the page smaller when it will not fit, and drops the gap when it never can", () => {
    const wide = sized(120);
    const shrunk = buildScene(template(), page, 1080, 1080, wide, {
      x: 540,
      width: 200,
    });
    expect(shrunk.layout.gapFits).toBe(true);
    expect(shrunk.layout.gap).not.toBeNull();
    expect(shrunk.template.base.font.size).toBeLessThan(100);

    const hopeless = buildScene(template(), page, 1080, 1080, wide, {
      x: 540,
      width: 1000,
    });
    expect(hopeless.layout.gap).toBeNull();
    expect(hopeless.template.base.font.size).toBe(100);
  });
});
