import { describe, expect, it } from "vite-plus/test";
import { evaluateFrame, type FrameWordInput } from "../frame-state";
import { mixColors } from "../colors";
import { REFERENCE_TEMPLATES } from "../references";
import type { Animator, CaptionTemplate, Decoration } from "../template";
import type { CaptionWord } from "../words";

const base = REFERENCE_TEMPLATES.style_01!.template;

const word = (text: string, startMs: number, endMs: number): CaptionWord => ({
  text,
  startMs,
  endMs,
});
const WORDS = [word("a", 0, 400), word("b", 400, 800), word("c", 800, 1200)];
const PAGE = { startMs: 0, endMs: 1200 };

const input = (
  overrides: Partial<FrameWordInput> = {},
  index = 0,
): FrameWordInput => ({
  word: WORDS[index]!,
  role: "normal",
  roleStyle: {},
  index,
  gradient: false,
  chars: 0,
  decorations: [],
  ...overrides,
});

const animator = (patch: Partial<Animator>): Animator => ({
  select: { scope: "word", roles: [], states: [], position: "any" },
  trigger: "enter",
  from: "page",
  durationMs: 1000,
  delayMs: 0,
  staggerMs: 0,
  ease: "linear",
  props: {},
  jitter: { rotate: 0, x: 0, y: 0, scale: 0 },
  tint: "#ff0000",
  seed: 1,
  after: "keep",
  periodMs: 0,
  ...patch,
});

const frame = (
  template: CaptionTemplate,
  timeMs: number,
  words: FrameWordInput[] = WORDS.map((_, i) => input({}, i)),
  scale = 1,
) =>
  evaluateFrame({
    template,
    page: PAGE,
    timeMs,
    scale,
    lineCount: 1,
    words,
  });

describe("evaluateFrame colours", () => {
  it("takes the word colour from the palette in turn", () => {
    const template = {
      ...base,
      states: { upcoming: {}, active: {}, spoken: {} },
      base: {
        ...base.base,
        fill: { ...base.base.fill, palette: ["#111111", "#222222"] },
      },
    };
    const result = frame(template, 100);
    expect(result.words.map((w) => w.paint.fill)).toEqual([
      "#111111",
      "#222222",
      "#111111",
    ]);
  });

  it("lets a state colour win over the palette and the base colour", () => {
    const template = {
      ...base,
      states: {
        ...base.states,
        active: { ...base.states.active, color: "#abcdef" },
      },
    };
    const result = frame(template, 500);
    expect(result.words[1]?.paint.fill).toBe("#abcdef");
    expect(result.words[0]?.paint.fill).not.toBe("#abcdef");
  });

  it("keeps a key word's role colour over active and previous state colours", () => {
    const template: CaptionTemplate = {
      ...base,
      states: {
        upcoming: {},
        active: { color: "#ffd400" },
        previous: { color: "#ffe57a" },
        spoken: {},
      },
    };
    const keyInput = (index: number) =>
      input({ role: "key", roleStyle: { color: "#ff4d6d" } }, index);
    const active = frame(template, 500, [
      input({}, 0),
      keyInput(1),
      input({}, 2),
    ]);
    expect(active.words[1]?.paint.fill).toBe("#ff4d6d");
    const previous = frame(template, 1000, [
      input({}, 0),
      keyInput(1),
      input({}, 2),
    ]);
    expect(previous.words[1]?.paint.fill).toBe("#ff4d6d");
    expect(previous.words[2]?.paint.fill).toBe("#ffd400");
  });

  it("uses the gradient only for a word with no colour of its own and no tint", () => {
    const withGradient = (tint: number): CaptionTemplate => ({
      ...base,
      states: { upcoming: {}, active: {}, spoken: {} },
      animators: [animator({ props: { tint: [tint, tint] } })],
    });
    const plain = frame(withGradient(0), 100, [input({ gradient: true })]);
    expect(plain.words[0]?.paint.gradient).toBe(true);
    const tinted = frame(withGradient(0.5), 100, [input({ gradient: true })]);
    expect(tinted.words[0]?.paint.gradient).toBe(false);
    expect(tinted.words[0]?.paint.fill).toBe(
      mixColors(base.base.fill.color, "#ff0000", 0.5),
    );
  });
});

describe("evaluateFrame motion", () => {
  it("scales and fades the word by the style of its state", () => {
    const template = {
      ...base,
      states: {
        ...base.states,
        active: { ...base.states.active, scale: 1.5, opacity: 0.5 },
      },
    };
    const result = frame(template, 500);
    expect(result.words[1]?.wrap.scale).toBeCloseTo(1.5);
    expect(result.words[1]?.wrap.opacity).toBeCloseTo(0.5);
    expect(result.words[0]?.wrap.scale).toBeCloseTo(
      base.states.spoken.scale ?? 1,
    );
  });

  it("evaluates the page, every line and every word on their own scope", () => {
    const template = {
      ...base,
      animators: [
        animator({
          select: { scope: "page", roles: [], states: [], position: "any" },
          props: { y: [1, 1] },
        }),
        animator({
          select: { scope: "line", roles: [], states: [], position: "any" },
          props: { y: [2, 2] },
        }),
      ],
    };
    const result = evaluateFrame({
      template,
      page: PAGE,
      timeMs: 100,
      scale: 1,
      lineCount: 2,
      words: [input()],
    });
    expect(result.block.y).toBe(1);
    expect(result.lines.map((line) => line.y)).toEqual([2, 2]);
  });

  it("gives each letter of a split word its own motion", () => {
    const template = {
      ...base,
      animators: [
        animator({
          select: { scope: "char", roles: [], states: [], position: "any" },
          props: { y: [-1, -1] },
        }),
      ],
    };
    const result = frame(template, 100, [input({ chars: 3 })]);
    expect(result.words[0]?.chars).toHaveLength(3);
    expect(result.words[0]?.chars[0]?.letter.y).toBe(-1);
    // The letters carry it, so the word as a whole stays still.
    expect(result.words[0]?.wrap.y).toBe(0);
  });

  it("gives a word that is not split the letter motion as a whole", () => {
    const template = {
      ...base,
      animators: [
        animator({
          select: { scope: "char", roles: [], states: [], position: "any" },
          props: { y: [-1, -1] },
        }),
      ],
    };
    const result = frame(template, 100, [input({ chars: 0 })]);
    expect(result.words[0]?.chars).toHaveLength(0);
    expect(result.words[0]?.wrap.y).toBe(-1);
  });
});

describe("evaluateFrame shadow", () => {
  it("scales the template shadow with the frame", () => {
    const template = {
      ...base,
      base: {
        ...base.base,
        shadow: {
          enabled: true,
          color: "#000000",
          blur: 4,
          offsetX: 1,
          offsetY: 2,
          opacity: 0.7,
        },
      },
    };
    const { shadow } = frame(template, 100, undefined, 2).words[0]!.paint;
    expect(shadow).toEqual({
      enabled: true,
      color: "#000000",
      blur: 8,
      offsetX: 2,
      offsetY: 4,
      opacity: 0.7,
    });
  });

  it("turns a glow into a coloured shadow without offset", () => {
    const template = {
      ...base,
      animators: [
        animator({ props: { glow: [1, 1], tint: [0, 0] }, tint: "#00ff00" }),
      ],
    };
    const { shadow } = frame(template, 100, undefined, 2).words[0]!.paint;
    expect(shadow).toEqual({
      enabled: true,
      color: "#00ff00",
      blur: 60,
      offsetX: 0,
      offsetY: 0,
      opacity: 1,
    });
  });
});

describe("evaluateFrame extras", () => {
  it("fills the progress bar as the page goes by", () => {
    expect(frame(base, 0).bar).toBe(0);
    expect(frame(base, 600).bar).toBeCloseTo(0.5);
    expect(frame(base, 5000).bar).toBe(1);
  });

  it("lights a decoration only in the states it asks for", () => {
    const pill: Decoration = {
      kind: "pill",
      select: { roles: [], states: ["active"] },
      color: "#ffffff",
      size: 10,
      radius: 8,
      reveal: "fade",
      count: 1,
    };
    const wipe: Decoration = { ...pill, kind: "wipe" };
    const result = frame(base, 500, [input({ decorations: [pill, wipe] }, 1)]);
    expect(result.words[0]?.decorations).toEqual([
      { on: true, progress: 100 / 120, exit: 0 },
      { on: true, progress: 0.25, exit: 0 },
    ]);
    const before = frame(base, 100, [input({ decorations: [pill] }, 1)]);
    expect(before.words[0]?.decorations).toEqual([
      { on: false, progress: 0, exit: 0 },
    ]);
    const leaving = frame(base, 880, [input({ decorations: [pill] }, 1)]);
    expect(leaving.words[0]?.decorations[0]).toMatchObject({
      on: false,
      progress: 0,
    });
    expect(leaving.words[0]?.decorations[0]?.exit).toBeCloseTo(0.5);
  });

  it("blends state colour and opacity smoothly instead of snapping in one frame", () => {
    const template: CaptionTemplate = {
      ...base,
      states: {
        upcoming: { opacity: 0.4 },
        active: { color: "#ff0000", opacity: 1 },
        spoken: { opacity: 0.8 },
      },
    };
    const mid = frame(template, 445);
    expect(mid.words[1]?.paint.fill).toBe(
      mixColors(base.base.fill.color, "#ff0000", 0.5),
    );
    expect(mid.words[1]?.wrap.opacity).toBeCloseTo(0.7);
  });

  it("styles only the immediately preceding spoken word with states.previous", () => {
    const template: CaptionTemplate = {
      ...base,
      states: {
        upcoming: { opacity: 0.4 },
        active: { color: "#ffd400", opacity: 1 },
        previous: { color: "#ffe57a", opacity: 0.9 },
        spoken: { opacity: 0.6 },
      },
    };
    const result = frame(template, 1000);
    // index 0 is older spoken, index 1 is immediately previous, index 2 is active
    expect(result.words[0]?.paint.fill).toBe(base.base.fill.color);
    expect(result.words[0]?.wrap.opacity).toBeCloseTo(0.6);
    expect(result.words[1]?.paint.fill).toBe("#ffe57a");
    expect(result.words[1]?.wrap.opacity).toBeCloseTo(0.9);
    expect(result.words[2]?.paint.fill).toBe("#ffd400");
    expect(result.words[2]?.wrap.opacity).toBeCloseTo(1);
  });

  it("blends a word smoothly from previous to spoken when active moves ahead", () => {
    const template: CaptionTemplate = {
      ...base,
      states: {
        upcoming: { opacity: 0.4 },
        active: { color: "#ffd400", opacity: 1 },
        previous: { color: "#ffe57a", opacity: 0.9 },
        spoken: { opacity: 0.5 },
      },
    };
    const mid = frame(template, 845);
    expect(mid.words[0]?.paint.fill).toBe(
      mixColors("#ffe57a", base.base.fill.color, 0.5),
    );
    expect(mid.words[0]?.wrap.opacity).toBeCloseTo(0.7);
  });

  it("shows the emoji from the start of the page before its word starts", () => {
    const result = frame(base, 0, [input({}, 1)]);
    expect(result.words[0]?.emoji).toEqual({ opacity: 1, scale: 1 });
    const later = frame(base, 700, [input({}, 1)]);
    expect(later.words[0]?.emoji).toEqual({ opacity: 1, scale: 1 });
  });
});
