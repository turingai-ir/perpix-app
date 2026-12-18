import { describe, expect, it } from "vite-plus/test";
import { evaluateFrame } from "../frame-state";
import { REFERENCE_TEMPLATES } from "../references";
import { DEFAULT_DECORATION, type Decoration } from "../template";

const template = REFERENCE_TEMPLATES.style_01!.template;
const word = { text: "key", startMs: 400, endMs: 800 };

const decorationAt = (decoration: Decoration, timeMs: number) =>
  evaluateFrame({
    template,
    page: { startMs: 0, endMs: 1200 },
    timeMs,
    scale: 1,
    lineCount: 1,
    words: [
      {
        word,
        role: "key",
        roleStyle: {},
        index: 0,
        gradient: false,
        chars: 0,
        decorations: [decoration],
      },
    ],
  }).words[0]!.decorations[0]!;

describe("a decoration's states", () => {
  const everyState: Decoration = {
    ...DEFAULT_DECORATION,
    select: { roles: ["key"], states: [] },
  };

  it("applies in every state when none is named, as an animator's selector does", () => {
    expect(decorationAt(everyState, 100).on).toBe(true);
    expect(decorationAt(everyState, 600).on).toBe(true);
    expect(decorationAt(everyState, 1000).on).toBe(true);
  });

  it("is visible from the start of the page and stays when no state is named", () => {
    expect(decorationAt(everyState, 100).progress).toBe(1);
    expect(decorationAt(everyState, 1000).progress).toBe(1);
  });

  it("applies only in the states named when some are", () => {
    const activeOnly: Decoration = {
      ...DEFAULT_DECORATION,
      select: { roles: [], states: ["active"] },
    };
    expect(decorationAt(activeOnly, 100).on).toBe(false);
    expect(decorationAt(activeOnly, 600).on).toBe(true);
    expect(decorationAt(activeOnly, 1000).on).toBe(false);
  });
});
