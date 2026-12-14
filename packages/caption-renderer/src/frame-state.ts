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
import type { CaptionTemplate, Decoration, RoleStyle } from "./template";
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
  decorations: Array<{ on: boolean; progress: number }>;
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

  const frameWords = words.map((placed): WordFrame => {
    const unit: Unit = {
      scope: "word",
      index: placed.index,
      count: words.length,
      role: placed.role,
      word: placed.word,
      seedIndex: placed.index,
    };
    const state = states[wordStateAt(placed.word, timeMs)];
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
    const colored =
      state.color ??
      placed.roleStyle.color ??
      (palette.length > 0 ? palette[placed.index % palette.length] : undefined);
    const gradient = placed.gradient && colored === undefined;
    const rest = colored ?? base.fill.color;
    const stroke =
      state.strokeColor ?? placed.roleStyle.strokeColor ?? base.stroke.color;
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
        scale: whole.scale * (state.scale ?? 1),
        opacity: whole.opacity * (state.opacity ?? 1),
      },
      reveal: whole.reveal,
      paint: paintOf(whole),
      chars,
      decorations: placed.decorations.map((decoration) => {
        // No state named means every state, as in an animator's selector.
        const { states } = decoration.select;
        const on =
          states.length === 0 ||
          states.includes(wordStateAt(placed.word, timeMs));
        const sweeps =
          decoration.kind === "wipe" || decoration.kind === "shine";
        return {
          on,
          progress: on
            ? stateProgress(placed.word, timeMs, sweeps ? "wipe" : "quick")
            : 0,
        };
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
