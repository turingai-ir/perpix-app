import {
  combine,
  emojiState,
  evaluate,
  stateProgress,
  wordStateAt,
  type Transform,
  type Unit,
} from "./animators";
import { mixColors } from "./colors";
import { NORMAL_ROLE } from "./roles";
import type {
  CaptionTemplate,
  Decoration,
  RoleStyle,
  StateStyle,
} from "./template";
import type { CaptionPage, CaptionWord } from "./words";

/** What the renderer knows of a word once the page is laid out. */
export interface FrameWordInput {
  word: CaptionWord;
  role: string;
  roleStyle: RoleStyle;
  /** Its position in the page. */
  index: number;
  /** Whether the template fills words with a gradient. */
  gradient: boolean;
  /** How many letters are animated one by one; 0 when the word moves as a whole. */
  chars: number;
  /** The decorations that apply to this word, in the template's order. */
  decorations: readonly Decoration[];
}

export interface FrameInput {
  template: CaptionTemplate;
  page: Pick<CaptionPage, "startMs" | "endMs">;
  timeMs: number;
  /** Frame height over the reference height. */
  scale: number;
  lineCount: number;
  words: readonly FrameWordInput[];
}

export interface TextPaint {
  fill: string;
  /** Fill with the template's gradient instead of `fill`. */
  gradient: boolean;
  stroke: string;
  /** Sizes in frame pixels. */
  shadow: {
    enabled: boolean;
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
    opacity: number;
  };
}

export interface WordFrame {
  /** What moves the word, and its letters with it. */
  wrap: Transform;
  reveal: number;
  /** For the word's text, when its letters are not drawn one by one. */
  paint: TextPaint;
  chars: Array<{ letter: Transform; paint: TextPaint }>;
  /** One per decoration of the word. */
  decorations: Array<{ on: boolean; progress: number; exit: number }>;
  emoji: { opacity: number; scale: number };
}

export interface FrameState {
  block: Transform;
  lines: Transform[];
  words: WordFrame[];
  /** How much of the progress bar is filled, from 0 to 1. */
  bar: number;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
/** Short blend when crossing upcoming -> active -> spoken so highlights never snap in a single frame. */
const STATE_FADE_MS = 90;
/** Smooth fade-out when a state-gated decoration (pill, underline, wipe, etc.) leaves active. */
const DECORATION_EXIT_MS = 160;

/**
 * What a caption looks like at one moment, as numbers: where each part has
 * moved to and what colour it is. It draws nothing, and gives the same answer
 * for the same input wherever it runs.
 */
export const evaluateFrame = ({
  template,
  page,
  timeMs,
  scale,
  lineCount,
  words,
}: FrameInput): FrameState => {
  const { base, states } = template;
  const hasChars = template.animators.some((a) => a.select.scope === "char");
  const pageUnit: Unit = {
    scope: "page",
    index: 0,
    count: 1,
    role: NORMAL_ROLE,
    seedIndex: 0,
  };
  const span = Math.max(1, page.endMs - page.startMs);

  const lines = Array.from({ length: lineCount }, (_, index) =>
    evaluate(
      template,
      {
        scope: "line",
        index,
        count: lineCount,
        role: NORMAL_ROLE,
        seedIndex: index,
      },
      page,
      timeMs,
    ),
  );

  const hasPreviousStyle =
    states.previous !== undefined && Object.keys(states.previous).length > 0;
  let activeIndex = -1;
  let lastSpokenIndex = -1;
  let activeStartMs = Number.NEGATIVE_INFINITY;
  for (const placed of words) {
    const s = wordStateAt(placed.word, timeMs);
    if (s === "active") {
      activeIndex = placed.index;
      activeStartMs = placed.word.startMs;
    } else if (s === "spoken" && placed.index > lastSpokenIndex) {
      lastSpokenIndex = placed.index;
    }
  }
  let previousIndex = -1;
  if (hasPreviousStyle) {
    previousIndex = activeIndex !== -1 ? activeIndex - 1 : lastSpokenIndex;
  }
  const justLeftPreviousIndex =
    hasPreviousStyle && activeIndex !== -1 ? activeIndex - 2 : -1;
  const previousWordStyle: StateStyle | undefined = hasPreviousStyle
    ? { ...states.spoken, ...states.previous }
    : undefined;

  const frameWords = words.map((placed): WordFrame => {
    const unit: Unit = {
      scope: "word",
      index: placed.index,
      count: words.length,
      role: placed.role,
      word: placed.word,
      seedIndex: placed.index,
    };
    const stateName = wordStateAt(placed.word, timeMs);
    let state: StateStyle = states[stateName];
    let previousState: StateStyle = state;
    let transitionStart = Number.NEGATIVE_INFINITY;
    if (placed.index === previousIndex && previousWordStyle) {
      state = previousWordStyle;
      previousState = states.active;
      transitionStart = placed.word.endMs;
    } else if (placed.index === justLeftPreviousIndex && previousWordStyle) {
      state = states.spoken;
      previousState = previousWordStyle;
      transitionStart = activeStartMs;
    } else if (stateName === "active") {
      previousState = states.upcoming;
      transitionStart = placed.word.startMs;
    } else if (stateName === "spoken") {
      previousState = states.active;
      transitionStart = placed.word.endMs;
    }
    const stateBlend =
      stateName === "upcoming"
        ? 1
        : clamp01((timeMs - transitionStart) / STATE_FADE_MS);
    const motion = evaluate(template, unit, page, timeMs);
    // A word with letters that are not animated separately gets the letter
    // animators as a whole, so a template still plays on Persian words.
    const whole =
      hasChars && placed.chars === 0
        ? combine(
            motion,
            evaluate(
              template,
              { ...unit, scope: "char", index: 0, count: 1 },
              page,
              timeMs,
            ),
          )
        : motion;

    const palette = base.fill.palette;
    const paletteColor =
      palette.length > 0 ? palette[placed.index % palette.length] : undefined;
    const colored = placed.roleStyle.color ?? state.color ?? paletteColor;
    const prevColored =
      placed.roleStyle.color ?? previousState.color ?? paletteColor;
    const gradient = placed.gradient && colored === undefined;
    const targetFill = colored ?? base.fill.color;
    const prevFill = prevColored ?? base.fill.color;
    const rest =
      stateBlend < 1 && prevFill !== targetFill
        ? mixColors(prevFill, targetFill, stateBlend)
        : targetFill;
    const targetStroke =
      state.strokeColor ?? placed.roleStyle.strokeColor ?? base.stroke.color;
    const prevStroke =
      previousState.strokeColor ??
      placed.roleStyle.strokeColor ??
      base.stroke.color;
    const stroke =
      stateBlend < 1 && prevStroke !== targetStroke
        ? mixColors(prevStroke, targetStroke, stateBlend)
        : targetStroke;
    const stateScale = lerp(
      previousState.scale ?? 1,
      state.scale ?? 1,
      stateBlend,
    );
    const stateOpacity = lerp(
      previousState.opacity ?? 1,
      state.opacity ?? 1,
      stateBlend,
    );
    const paintOf = (tr: Transform): TextPaint => ({
      fill: tr.tint > 0 ? mixColors(rest, tr.tintColor, tr.tint) : rest,
      gradient: gradient && tr.tint === 0,
      stroke,
      shadow:
        tr.glow > 0
          ? {
              enabled: true,
              color: tr.tintColor,
              blur: tr.glow * 30 * scale,
              offsetX: 0,
              offsetY: 0,
              opacity: 1,
            }
          : {
              enabled: base.shadow.enabled,
              color: base.shadow.color,
              blur: base.shadow.blur * scale,
              offsetX: base.shadow.offsetX * scale,
              offsetY: base.shadow.offsetY * scale,
              opacity: base.shadow.opacity,
            },
    });

    const chars = Array.from({ length: placed.chars }, (_, i) => {
      const letter = evaluate(
        template,
        {
          scope: "char",
          index: i,
          count: placed.chars,
          role: placed.role,
          word: placed.word,
          seedIndex: placed.index * 64 + i,
        },
        page,
        timeMs,
      );
      return { letter, paint: paintOf(combine(whole, letter)) };
    });

    return {
      wrap: {
        ...whole,
        scale: whole.scale * stateScale,
        opacity: whole.opacity * stateOpacity,
      },
      reveal: whole.reveal,
      paint: paintOf(whole),
      chars,
      decorations: placed.decorations.map((decoration) => {
        // No state named means every state, as in an animator's selector.
        const { states: wanted } = decoration.select;
        const on = wanted.length === 0 || wanted.includes(stateName);
        const sweeps =
          decoration.kind === "wipe" || decoration.kind === "shine";
        const justLeftActive =
          !on &&
          stateName === "spoken" &&
          wanted.includes("active") &&
          decoration.kind !== "shine";
        const exit = justLeftActive
          ? clamp01(1 - (timeMs - placed.word.endMs) / DECORATION_EXIT_MS)
          : 0;
        // Role-only (no state named) non-sweeping decorations stay visible from the start of the page,
        // entering together with their word instead of waiting for word.startMs.
        const alwaysShown = wanted.length === 0 && !sweeps;
        let progress = 0;
        if (on) {
          progress = alwaysShown
            ? 1
            : stateProgress(placed.word, timeMs, sweeps ? "wipe" : "quick");
        }
        return { on, progress, exit };
      }),
      emoji: emojiState(placed.word, timeMs),
    };
  });

  return {
    block: evaluate(template, pageUnit, page, timeMs),
    lines,
    words: frameWords,
    bar: clamp01((timeMs - page.startMs) / span),
  };
};
