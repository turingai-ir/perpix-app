import type { Transform } from "./animators";
import type { Bounds, Command, Paint } from "./display-list";
import type { FrameState, TextPaint } from "./frame-state";
import type { PageScene, SceneWord } from "./page-scene";
import { rowSlidingCommands } from "./sliding-highlight";

/** Where a word's middle is once the page, its line and the word itself have moved. */
export interface WordPosition {
  x: number;
  y: number;
}

/** The part of a transform that moves a group; the rest of the look is the frame's. */
const group = (
  restX: number,
  restY: number,
  tr: Transform,
  fontSize: number,
  scale: number,
  extra: { clip?: Bounds; bounds?: Bounds } = {},
): Command => ({
  op: "push",
  x: restX + tr.x * fontSize,
  y: restY + tr.y * fontSize,
  scaleX: tr.scale * tr.scaleX,
  scaleY: tr.scale * tr.scaleY,
  rotation: tr.rotate,
  skewX: Math.tan((tr.skewX * Math.PI) / 180),
  opacity: tr.opacity,
  clip: extra.clip,
  // A blur under a third of a pixel cannot be seen, and costs a picture.
  blur:
    tr.blur > 0.3 && extra.bounds
      ? { radius: tr.blur * scale, bounds: extra.bounds }
      : undefined,
});

const textCommand = (
  word: SceneWord,
  text: string,
  paint: TextPaint,
): Command => {
  const fill: Paint = paint.gradient
    ? {
        kind: "linear",
        from: { x: 0, y: 0 },
        to: { x: 0, y: word.height },
        stops: [
          [0, word.gradientColors.from],
          [1, word.gradientColors.to],
        ],
      }
    : paint.fill;
  return {
    op: "text",
    text,
    font: word.font,
    lineHeight: word.fontSize,
    direction: word.direction,
    fill,
    stroke:
      word.strokeWidth > 0
        ? { color: paint.stroke, width: word.strokeWidth, join: "round" }
        : undefined,
    shadow: paint.shadow.enabled
      ? {
          color: paint.shadow.color,
          blur: paint.shadow.blur,
          offsetX: paint.shadow.offsetX,
          offsetY: paint.shadow.offsetY,
        }
      : undefined,
    // The outline has no shadow of its own; only the fill casts one.
    shadowOnStroke: false,
  };
};

const wordCommands = (
  scene: PageScene,
  word: SceneWord,
  wordIndex: number,
  handledSliding: ReadonlySet<string>,
  state: FrameState["words"][number],
  restX: number,
  timeMs: number,
  out: Command[],
) => {
  const { fontSize, lineHeight, scale } = scene.layout;
  const room = scene.margin + 40 * scale;
  const covered = word.width * Math.max(0, state.reveal);
  const beside = word.emoji
    ? Math.abs(word.emoji.restX) + word.emoji.width / 2 - word.width / 2
    : 0;
  // Uncovers the word from its first letter; wide open when fully shown.
  const clip: Bounds =
    state.reveal >= 1
      ? {
          x: -word.width / 2 - room - beside,
          y: -word.height / 2 - room - lineHeight,
          width: word.width + 2 * (room + beside),
          height: word.height + 2 * room + lineHeight,
        }
      : {
          x: word.rtl ? word.width / 2 - covered : -word.width / 2,
          y: -word.height / 2 - room - lineHeight,
          width: covered,
          height: word.height + 2 * room + lineHeight,
        };
  out.push(
    group(restX, 0, state.wrap, fontSize, scale, { clip, bounds: word.bounds }),
  );

  const drawDecorations = (layer: "behind" | "above") => {
    word.decorations.forEach(({ prepared }, i) => {
      if (prepared.layer !== layer) return;
      if (handledSliding.has(`${wordIndex}:${i}`)) return;
      const { on, progress, exit } = state.decorations[i]!;
      if (!on && exit > 0) {
        out.push(
          { op: "push", opacity: exit },
          ...prepared.draw(true, 1, timeMs),
          { op: "pop" },
        );
        return;
      }
      out.push(...prepared.draw(on, progress, timeMs));
    });
  };

  drawDecorations("behind");
  word.pieces.forEach((piece, i) => {
    if (word.split) {
      const letter = state.chars[i]!;
      out.push(
        group(piece.restX, 0, letter.letter, fontSize, scale, {
          bounds: {
            x: -piece.width / 2 - scene.margin,
            y: -word.height / 2 - scene.margin,
            width: piece.width + 2 * scene.margin,
            height: word.height + 2 * scene.margin,
          },
        }),
        { op: "push", x: -piece.width / 2, y: -word.height / 2 },
        textCommand(word, piece.text, letter.paint),
        { op: "pop" },
        { op: "pop" },
      );
    } else {
      out.push(
        { op: "push", x: -piece.width / 2, y: -word.height / 2 },
        textCommand(word, piece.text, state.paint),
        { op: "pop" },
      );
    }
  });
  drawDecorations("above");

  if (word.emoji) {
    const { emoji } = word;
    out.push(
      {
        op: "push",
        x: emoji.restX,
        y: 0,
        scaleX: state.emoji.scale,
        scaleY: state.emoji.scale,
        offsetX: emoji.width / 2,
        offsetY: emoji.height / 2,
        opacity: state.emoji.opacity,
      },
      {
        op: "text",
        text: emoji.text,
        font: emoji.font,
        lineHeight: emoji.size,
        direction: "inherit",
        fill: "#ffffff",
        shadowOnStroke: true,
      },
      { op: "pop" },
    );
  }
  out.push({ op: "pop" });
};

/**
 * The commands that draw a page at one moment, from where its parts rest and
 * how the frame has moved them. Also where each word's middle ended up, for
 * telling which word a pointer is on.
 */
export const sceneCommands = (
  scene: PageScene,
  frame: FrameState,
  timeMs: number,
): { commands: Command[]; positions: WordPosition[] } => {
  const { layout, template } = scene;
  const { fontSize, scale, padding, blockWidth, blockHeight, halfBox } = layout;
  const { margin } = scene;
  const lineHeight = layout.lineHeight;
  const out: Command[] = [];

  const blockBounds: Bounds = {
    x: -blockWidth / 2 - padding - margin,
    y: -halfBox - margin,
    width: blockWidth + 2 * padding + 2 * margin,
    height: 2 * halfBox + 2 * margin,
  };
  out.push(
    group(layout.centerX, layout.centerY, frame.block, fontSize, scale, {
      bounds: blockBounds,
    }),
  );

  const { box } = template;
  if (box.enabled) {
    out.push(
      {
        op: "push",
        x: -blockWidth / 2 - padding,
        y: -blockHeight / 2 - padding,
        opacity: box.opacity,
      },
      {
        op: "rect",
        width: blockWidth + 2 * padding,
        height: blockHeight + 2 * padding,
        radius: box.radius * scale,
        fill: box.color,
      },
      { op: "pop" },
    );
  }

  // A bar under the caption that fills as the page goes by.
  for (const { decoration, full } of scene.bars) {
    const covered = full * frame.bar;
    out.push(
      {
        op: "push",
        x: -full / 2,
        y: blockHeight / 2 + padding + 14 * scale,
        offsetX: scene.rtl ? covered - full : 0,
      },
      {
        op: "rect",
        width: covered,
        height: Math.max(2, decoration.size * scale),
        radius: decoration.radius * scale,
        fill: decoration.color,
      },
      { op: "pop" },
    );
  }

  const positions: WordPosition[] = scene.words.map(() => ({ x: 0, y: 0 }));
  layout.rows.forEach((row, rowIndex) => {
    const lineTransform = frame.lines[rowIndex]!;
    out.push(
      group(0, row.restY, lineTransform, fontSize, scale, {
        bounds: {
          x: -blockWidth / 2 - margin,
          y: -lineHeight / 2 - margin,
          width: Math.max(blockWidth, row.width) + 2 * margin,
          height: lineHeight + 2 * margin,
        },
      }),
    );
    const handledSliding = rowSlidingCommands(scene, frame, row.indices, out);
    for (const wordIndex of row.order) {
      const word = scene.words[wordIndex]!;
      const state = frame.words[wordIndex]!;
      const restX = layout.words[wordIndex]!.restX;
      positions[wordIndex] = {
        x:
          layout.centerX +
          frame.block.x * fontSize +
          lineTransform.x * fontSize +
          restX +
          state.wrap.x * fontSize,
        y:
          layout.centerY +
          frame.block.y * fontSize +
          row.restY +
          lineTransform.y * fontSize +
          state.wrap.y * fontSize,
      };
      wordCommands(
        scene,
        word,
        wordIndex,
        handledSliding,
        state,
        restX,
        timeMs,
        out,
      );
    }
    out.push({ op: "pop" });
  });
  out.push({ op: "pop" });
  return { commands: out, positions };
};
