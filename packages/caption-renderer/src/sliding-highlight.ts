import type { Command } from "./display-list";
import type { FrameState } from "./frame-state";
import type { PageScene, SceneWord } from "./page-scene";
import type { Decoration } from "./template";

/** Duration of the smooth glide when a pill or underline moves to the next word on the same line (matches quick stateProgress). */
export const SLIDE_MS = 120;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

export const isSlidingDecoration = (decoration: Decoration): boolean =>
  (decoration.kind === "pill" || decoration.kind === "underline") &&
  decoration.select.roles.length === 0 &&
  decoration.select.states.length === 1 &&
  decoration.select.states[0] === "active";

interface SlideRect {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

const rectForWord = (
  decoration: Decoration,
  word: SceneWord,
  restX: number,
  wordScale: number,
  scale: number,
): SlideRect => {
  const size = decoration.size * scale;
  const w = word.width * wordScale;
  const h = word.height * wordScale;
  if (decoration.kind === "pill") {
    return {
      x: restX - w / 2 - size,
      y: -h / 2 - size / 2,
      width: w + 2 * size,
      height: h + size,
      radius: decoration.radius * scale,
    };
  }
  const thickness = Math.max(1, size);
  return {
    x: restX - w / 2,
    y: h / 2 + thickness * 0.2,
    width: w,
    height: thickness,
    radius: Math.min(decoration.radius * scale, thickness / 2),
  };
};

/**
 * Draws one shared pill/underline gliding smoothly between consecutive active
 * words on the same row. Returns the set of word indices handled for the row.
 */
export function rowSlidingCommands(
  scene: PageScene,
  frame: FrameState,
  rowIndices: readonly number[],
  out: Command[],
): Set<string> {
  const handled = new Set<string>();
  const { layout } = scene;

  for (const decoration of scene.template.decorations) {
    if (!isSlidingDecoration(decoration)) continue;

    // Find the active word in this row carrying this decoration.
    let activeWordIndex = -1;
    let activeSlot = -1;
    for (const wordIndex of rowIndices) {
      const word = scene.words[wordIndex]!;
      const state = frame.words[wordIndex]!;
      const slot = word.decorations.findIndex(
        (entry) => entry.decoration === decoration,
      );
      if (slot === -1) continue;
      if (state.decorations[slot]?.on) {
        activeWordIndex = wordIndex;
        activeSlot = slot;
        break;
      }
    }
    if (activeWordIndex === -1) continue;

    const activeWord = scene.words[activeWordIndex]!;
    const activeState = frame.words[activeWordIndex]!;
    const activeRestX = layout.words[activeWordIndex]!.restX;
    const to = rectForWord(
      decoration,
      activeWord,
      activeRestX,
      activeState.wrap.scale,
      layout.scale,
    );

    // Slide from the immediately preceding word when it sits on this same row.
    const prevWordIndex = activeWordIndex - 1;
    const prevInRow = rowIndices.includes(prevWordIndex);
    let drawRect = to;
    let opacity = activeState.decorations[activeSlot]!.progress;
    let slid = false;

    if (prevInRow) {
      const prevWord = scene.words[prevWordIndex]!;
      const prevState = frame.words[prevWordIndex]!;
      const prevSlot = prevWord.decorations.findIndex(
        (entry) => entry.decoration === decoration,
      );
      if (prevSlot !== -1) {
        const from = rectForWord(
          decoration,
          prevWord,
          layout.words[prevWordIndex]!.restX,
          prevState.wrap.scale,
          layout.scale,
        );
        const raw = clamp01(activeState.decorations[activeSlot]!.progress);
        const t = easeOutCubic(raw);
        drawRect = {
          x: lerp(from.x, to.x, t),
          y: lerp(from.y, to.y, t),
          width: lerp(from.width, to.width, t),
          height: lerp(from.height, to.height, t),
          radius: lerp(from.radius, to.radius, t),
        };
        opacity = 1;
        slid = true;
        handled.add(`${prevWordIndex}:${prevSlot}`);
      }
    }

    if (!slid) continue;
    handled.add(`${activeWordIndex}:${activeSlot}`);
    out.push(
      {
        op: "push",
        x: drawRect.x,
        y: drawRect.y,
        opacity,
      },
      {
        op: "rect",
        width: drawRect.width,
        height: drawRect.height,
        radius: drawRect.radius,
        fill: decoration.color,
      },
      { op: "pop" },
    );
  }

  return handled;
}
