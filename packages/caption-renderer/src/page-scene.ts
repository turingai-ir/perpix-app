import { captionDirection } from "./caption-bidi";
import {
  prepareDecoration,
  type PreparedDecoration,
} from "./decoration-commands";
import type { Bounds } from "./display-list";
import {
  layoutPage,
  SPACE_RATIO,
  pageMetrics,
  type PageGap,
  type PageLayout,
} from "./page-layout";
import { NORMAL_ROLE, roleOf } from "./roles";
import type { MeasureText } from "./text-measure";
import type { CaptionTemplate, Decoration, RoleStyle } from "./template";
import { isRtl, type CaptionPage, type CaptionWord } from "./words";

/** The letters of a word as the user sees them (a letter with its marks is one). */
interface SegmenterLike {
  segment(text: string): Iterable<{ segment: string }>;
}

const makeSegmenter = (): SegmenterLike | null => {
  const ctor = (
    Intl as unknown as {
      Segmenter?: new (
        locale?: string,
        options?: { granularity: "grapheme" },
      ) => SegmenterLike;
    }
  ).Segmenter;
  return ctor ? new ctor(undefined, { granularity: "grapheme" }) : null;
};

/** Built once: making a segmenter is costly, and every word of every page asks for it. */
let segmenter: SegmenterLike | null | undefined;

const splitLetters = (text: string): string[] => {
  if (segmenter === undefined) segmenter = makeSegmenter();
  return segmenter
    ? Array.from(segmenter.segment(text), (part) => part.segment)
    : Array.from(text);
};

/** A piece of a word that is drawn on its own: the whole word, or one letter of it. */
export interface ScenePiece {
  text: string;
  width: number;
  /** Where its middle is, from the middle of the word. */
  restX: number;
}

export interface SceneWord {
  word: CaptionWord;
  role: string;
  roleStyle: RoleStyle;
  index: number;
  rtl: boolean;
  width: number;
  height: number;
  /** One piece for the word, or one per letter when letters are animated. */
  pieces: ScenePiece[];
  split: boolean;
  font: string;
  fontSize: number;
  direction: "ltr" | "rtl";
  strokeWidth: number;
  gradient: boolean;
  gradientColors: { from: string; to: string };
  decorations: Array<{ decoration: Decoration; prepared: PreparedDecoration }>;
  emoji: {
    text: string;
    font: string;
    size: number;
    width: number;
    height: number;
    /** Where the emoji's middle is, from the middle of its word. */
    restX: number;
  } | null;
  /** Where a blurred word is drawn from, in its own space. */
  bounds: Bounds;
}

export interface PageScene {
  template: CaptionTemplate;
  layout: PageLayout;
  words: SceneWord[];
  /** The page's direction, and the direction of its progress bar. */
  rtl: boolean;
  /** Room around a part, for the blur and the clip not to cut it. */
  margin: number;
  bars: Array<{ decoration: Decoration; full: number }>;
}

/** A page too wide for the room beside a gap is set smaller by this much, up to `SHRINK_STEPS` times. */
const SHRINK = 0.85;
const SHRINK_STEPS = 4;

/**
 * Measures every word of a page and works out where each goes, once for a
 * frame size; what moves from moment to moment is `evaluateFrame`'s business.
 * With a `gap` the words keep out of it; a page that cannot fit beside it at
 * any size down to about half is laid out as if there were no gap.
 */
export const buildScene = (
  template: CaptionTemplate,
  page: CaptionPage,
  width: number,
  height: number,
  measure: MeasureText,
  gap?: PageGap | null,
  /** Which way the whole caption reads; the page's own words say when it is not given. */
  direction = captionDirection(page.words.map((word) => word.text)),
): PageScene => {
  const laidOut = (look: CaptionTemplate, around: PageGap | null) =>
    sceneOf(look, page, width, height, measure, around, direction);
  if (!gap) return laidOut(template, null);
  let current = template;
  for (let step = 0; step <= SHRINK_STEPS; step++) {
    const scene = laidOut(current, gap);
    if (scene.layout.gapFits) return scene;
    current = {
      ...current,
      base: {
        ...current.base,
        font: { ...current.base.font, size: current.base.font.size * SHRINK },
      },
    };
  }
  return laidOut(template, null);
};

/** Sentence marks at the end of a word, which belong to the sentence and not to the word's own letters. */
const END_MARKS = /[.!?…:;,]+$/;

/** Whether the word after goes on in left-to-right letters, or digits, so a mark before it stays between them. */
const goesOnLeftToRight = (next: CaptionWord | undefined) =>
  next !== undefined && !isRtl(next.text) && /[\p{L}\p{N}]/u.test(next.text);

const sceneOf = (
  template: CaptionTemplate,
  page: CaptionPage,
  width: number,
  height: number,
  measure: MeasureText,
  gap: PageGap | null,
  direction: "ltr" | "rtl",
): PageScene => {
  const { base, emoji } = template;
  const { scale, fontSize } = pageMetrics(template, height);
  const stroke = base.stroke.width;
  const rtl = direction === "rtl";
  const hasChars = template.animators.some((x) => x.select.scope === "char");
  const margin = 60 * scale;
  const space = fontSize * SPACE_RATIO;

  const words = page.words.map((word, index): SceneWord => {
    const role = roleOf(word, page, template);
    const roleStyle: RoleStyle =
      role === NORMAL_ROLE ? {} : (template.roles[role] ?? {});
    const wordRtl = isRtl(word.text);
    const italic = roleStyle.italic ?? base.font.italic;
    const weight = roleStyle.weight ?? base.font.weight;
    const upper = roleStyle.uppercase ?? base.text.uppercase;
    const size = fontSize * (roleStyle.scale ?? 1);
    const fontFamily = roleStyle.family ?? base.font.family;
    const font = `${italic ? "italic " : ""}${weight} ${size}px "${fontFamily}"`;
    // In a right-to-left sentence the mark after its last English word stands on the far left.
    const marks =
      rtl && !wordRtl && !goesOnLeftToRight(page.words[index + 1])
        ? (END_MARKS.exec(word.text)?.[0] ?? "")
        : "";
    const wordDirection = wordRtl || marks ? "rtl" : "ltr";
    // Letter spacing would break the joined letters of Arabic script.
    const spacing = wordRtl ? 0 : base.text.letterSpacing * scale;
    const shown = (content: string) =>
      upper ? content.toUpperCase() : content;
    const widthOf = (content: string) =>
      Math.max(
        0,
        ...shown(content)
          .split("\n")
          .map(
            (line) =>
              measure(line, font, wordDirection) +
              (spacing > 0 ? Math.max(0, line.length - 1) * spacing : 0),
          ),
      );

    let pieces: ScenePiece[];
    let w: number;
    const h = size;
    const split = hasChars && !wordRtl;
    if (split) {
      // Letters are placed one by one, which is safe for scripts whose
      // letters do not join.
      const letters = splitLetters(word.text).map((letter) => ({
        text: shown(letter),
        width: widthOf(letter),
      }));
      w = letters.reduce((sum, letter) => sum + letter.width, 0);
      // The pieces keep their reading order; only where the end marks stand changes.
      const body = letters.length - marks.length;
      const places = [
        ...letters.slice(body).reverse(),
        ...letters.slice(0, body),
      ];
      const restX = new Map<(typeof letters)[number], number>();
      let cursor = -w / 2;
      for (const letter of places) {
        restX.set(letter, cursor + letter.width / 2);
        cursor += letter.width;
      }
      pieces = letters.map((letter) => ({
        ...letter,
        restX: restX.get(letter)!,
      }));
    } else {
      w = widthOf(word.text);
      pieces = [{ text: shown(word.text), width: w, restX: 0 }];
    }

    const decorations: SceneWord["decorations"] = [];
    for (const decoration of template.decorations) {
      const { roles } = decoration.select;
      if (roles.length > 0 && !roles.includes(role)) continue;
      const prepared = prepareDecoration(decoration, {
        startMs: word.startMs,
        w,
        h,
        rtl: wordRtl,
        scale,
        text: {
          text: shown(word.text),
          font,
          lineHeight: size,
          direction: wordDirection,
        },
        hasChars: split,
        seedIndex: index,
      });
      if (prepared) decorations.push({ decoration, prepared });
    }

    let emojiScene: SceneWord["emoji"] = null;
    // The bounds reach over the emoji beside the word, so a blur does not cut it.
    let before = 0;
    let after = 0;
    if (emoji.enabled && word.emoji) {
      const emojiSize = fontSize * emoji.size;
      const emojiFont = `normal ${emojiSize}px sans-serif`;
      const emojiWidth = measure(word.emoji, emojiFont, "inherit");
      const reach = space + emojiWidth;
      // After its word in reading order: on the left in a right-to-left page.
      const offset = w / 2 + space + emojiWidth / 2;
      if (rtl) before = reach;
      else after = reach;
      emojiScene = {
        text: word.emoji,
        font: emojiFont,
        size: emojiSize,
        width: emojiWidth,
        height: emojiSize,
        restX: rtl ? -offset : offset,
      };
    }

    return {
      word,
      role,
      roleStyle,
      index,
      rtl: wordRtl,
      width: w,
      height: h,
      pieces,
      split,
      font,
      fontSize: size,
      direction: wordDirection,
      strokeWidth: (roleStyle.strokeWidth ?? stroke) * scale,
      gradient: base.fill.gradient.enabled,
      gradientColors: {
        from: base.fill.gradient.from,
        to: base.fill.gradient.to,
      },
      decorations,
      emoji: emojiScene,
      bounds: {
        x: -w / 2 - margin - before,
        y: -h / 2 - margin,
        width: w + before + after + 2 * margin,
        height: h + 2 * margin,
      },
    };
  });

  // The room each word's emoji takes beside it in the row.
  const extras = words.map(({ emoji: beside }) =>
    beside ? space + beside.width : 0,
  );
  const layout = layoutPage({
    template,
    texts: words.map(({ word }) => word.text),
    widths: words.map(({ width: w }, i) => w + extras[i]!),
    direction,
    width,
    height,
    gap,
  });

  // From the middle of the word with its emoji to the middle of the word itself.
  layout.words.forEach((placed, i) => {
    placed.restX += ((rtl ? 1 : -1) * extras[i]!) / 2;
  });

  const bars = template.decorations
    .filter((decoration) => decoration.kind === "progress")
    .map((decoration) => ({
      decoration,
      full: layout.blockWidth + 2 * layout.padding,
    }));

  return { template, layout, words, rtl, margin, bars };
};
