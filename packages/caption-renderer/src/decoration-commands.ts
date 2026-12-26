import { seeded } from "./animators";
import { withAlpha } from "./colors";
import type { Command, Paint } from "./display-list";
import type { Decoration } from "./template";

/** What a decoration needs to know about the word it belongs to. */
export interface DecorationGeometry {
  startMs: number;
  /** Width and height of the word's text, in px. */
  w: number;
  h: number;
  rtl: boolean;
  /** Frame height over 1080. */
  scale: number;
  /** The word as it is drawn, to draw a coloured copy of it. */
  text: {
    text: string;
    font: string;
    lineHeight: number;
    direction: "ltr" | "rtl";
  };
  /** Whether the word's letters move on their own, which a copy of the word cannot follow. */
  hasChars: boolean;
  seedIndex: number;
}

export interface PreparedDecoration {
  /** Under the text, or over it. */
  layer: "behind" | "above";
  /**
   * What to draw for the moment. `on` says whether the word is in one of the
   * states the decoration was asked for; `progress` is how far the highlight
   * has come, from 0 to 1.
   */
  draw: (on: boolean, progress: number, timeMs: number) => Command[];
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** A rectangle that appears by fading, or grows from the word's first letter. */
const rectangle = (
  decoration: Decoration,
  rtl: boolean,
  box: { x: number; y: number; width: number; height: number; radius: number },
  layer: "behind" | "above",
): PreparedDecoration => ({
  layer,
  draw: (on, progress) => {
    const sweeps = decoration.reveal === "sweep";
    const covered = sweeps ? box.width * progress : box.width;
    return [
      {
        op: "push",
        x: box.x,
        y: box.y,
        offsetX: sweeps && rtl ? covered - box.width : 0,
        opacity: on ? (sweeps ? 1 : progress) : 0,
      },
      {
        op: "rect",
        width: covered,
        height: box.height,
        radius: box.radius,
        fill: decoration.color,
      },
      { op: "pop" },
    ];
  },
});

/** An outline that is drawn along its length, or fades in. */
const outline = (
  decoration: Decoration,
  length: number,
  strokeWidth: number,
  shape: { x?: number; y?: number; rotation?: number },
  cap: "butt" | "round",
  body: (stroke: {
    color: string;
    width: number;
    cap?: "butt" | "round";
    join?: "round";
    dash: number[];
    dashOffset: number;
  }) => Command,
): PreparedDecoration => ({
  layer: "behind",
  draw: (on, progress) => {
    const sweeps = decoration.reveal === "sweep";
    return [
      {
        op: "push",
        x: shape.x,
        y: shape.y,
        rotation: shape.rotation,
        opacity: on ? (sweeps ? 1 : progress) : 0,
      },
      body({
        color: decoration.color,
        width: strokeWidth,
        cap: cap === "round" ? "round" : undefined,
        join: cap === "round" ? undefined : "round",
        dash: [length, length],
        dashOffset: sweeps ? length * (1 - progress) : 0,
      }),
      { op: "pop" },
    ];
  },
});

/**
 * Prepares the decoration of one word, or nothing if it cannot be drawn for
 * it. The shapes are worked out once; `draw` only picks what shows.
 */
export const prepareDecoration = (
  decoration: Decoration,
  g: DecorationGeometry,
): PreparedDecoration | null => {
  const { w, h, rtl, scale } = g;
  const size = decoration.size * scale;
  const radius = decoration.radius * scale;
  const { color } = decoration;

  switch (decoration.kind) {
    case "wipe": {
      if (g.hasChars) return null;
      return {
        layer: "above",
        draw: (on, progress) => {
          const covered = w * (on ? progress : 0);
          return [
            {
              op: "push",
              x: -w / 2,
              y: -h / 2,
              clip: {
                x: rtl ? w - covered : 0,
                y: 0,
                width: covered,
                height: h,
              },
            },
            {
              op: "text",
              ...g.text,
              fill: color,
              shadowOnStroke: false,
            },
            { op: "pop" },
          ];
        },
      };
    }
    case "shine": {
      if (g.hasChars) return null;
      const band = w * 0.6;
      const clear = withAlpha(color, 0);
      return {
        layer: "above",
        draw: (on, progress, timeMs) => {
          let sweep = progress;
          let visible = on && progress < 1;
          // Repeat a gentle glint every 2.2s while visible so shine presets stay alive.
          if (on && progress >= 1) {
            const since = timeMs - g.startMs;
            if (since >= 2200) {
              const phase = (since - 2200) % 2200;
              if (phase < 650) {
                sweep = phase / 650;
                visible = true;
              }
            }
          }
          const start = rtl
            ? w - sweep * (w + band)
            : -band + sweep * (w + band);
          const fill: Paint = {
            kind: "linear",
            from: { x: start, y: 0 },
            to: { x: start + band, y: 0 },
            stops: [
              [0, clear],
              [0.5, color],
              [1, clear],
            ],
          };
          return [
            {
              op: "push",
              x: -w / 2,
              y: -h / 2,
              opacity: visible ? 1 : 0,
            },
            { op: "text", ...g.text, fill, shadowOnStroke: false },
            { op: "pop" },
          ];
        },
      };
    }
    case "pill":
      return rectangle(
        decoration,
        rtl,
        {
          x: -w / 2 - size,
          y: -h / 2 - size / 2,
          width: w + 2 * size,
          height: h + size,
          radius,
        },
        "behind",
      );
    case "marker":
      return rectangle(
        decoration,
        rtl,
        {
          x: -w / 2 - 0.1 * h,
          y: h * 0.02,
          width: w + 0.2 * h,
          height: h * 0.42,
          radius,
        },
        "behind",
      );
    case "underline": {
      const thickness = Math.max(1, size);
      return rectangle(
        decoration,
        rtl,
        {
          x: -w / 2,
          y: h / 2 + thickness * 0.2,
          width: w,
          height: thickness,
          radius: Math.min(radius, thickness / 2),
        },
        "behind",
      );
    }
    case "strike": {
      const thickness = Math.max(1, size);
      return rectangle(
        decoration,
        rtl,
        {
          x: -w / 2,
          y: h * 0.06 - thickness / 2,
          width: w,
          height: thickness,
          radius: Math.min(radius, thickness / 2),
        },
        "above",
      );
    }
    case "frame": {
      const padX = 0.18 * h;
      const padY = 0.08 * h;
      const width = w + 2 * padX;
      const height = h + 2 * padY;
      return outline(
        decoration,
        2 * (w + h + 2 * padX + 2 * padY),
        Math.max(1, size),
        { x: -w / 2 - padX, y: -h / 2 - padY },
        "butt",
        (stroke) => ({ op: "rect", width, height, radius, stroke }),
      );
    }
    case "circle": {
      const rx = w / 2 + 0.3 * h;
      const ry = h / 2 + 0.12 * h;
      // Ramanujan's approximation of an ellipse's perimeter.
      const length =
        Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
      return outline(
        decoration,
        length,
        Math.max(1, size),
        { rotation: -3 },
        "round",
        (stroke) => ({ op: "ellipse", radiusX: rx, radiusY: ry, stroke }),
      );
    }
    case "squiggle": {
      const thickness = Math.max(1, size);
      const amplitude = Math.max(2, thickness * 0.9);
      const period = Math.max(8 * scale, h * 0.32);
      const step = period / 6;
      const points: number[] = [];
      for (let x = -w / 2; x <= w / 2 + step; x += step) {
        points.push(
          x,
          h / 2 +
            amplitude * 1.4 +
            Math.sin(((x + w / 2) / period) * 2 * Math.PI) * amplitude,
        );
      }
      const sweeps = decoration.reveal === "sweep";
      return {
        layer: "behind",
        draw: (on, progress) => {
          const span = (w + 2 * amplitude) * (sweeps ? progress : 1);
          return [
            {
              op: "push",
              opacity: on ? (sweeps ? 1 : progress) : 0,
              clip: {
                x: rtl ? w / 2 + amplitude - span : -w / 2 - amplitude,
                y: -h,
                width: span,
                height: 3 * h,
              },
            },
            {
              op: "polyline",
              points,
              stroke: { color, width: thickness, cap: "round", join: "round" },
            },
            { op: "pop" },
          ];
        },
      };
    }
    case "sparkle": {
      const count = Math.max(1, Math.round(decoration.count));
      const seed = g.seedIndex * 13 + 5;
      const popCommand: Command = { op: "pop" };
      const stars = Array.from({ length: count }, (_, i) => {
        const outer = h * (0.1 + 0.1 * (seeded(seed, i, 3) * 0.5 + 0.5));
        const starCommand: Command = {
          op: "star",
          points: 4,
          inner: outer * 0.3,
          outer,
          fill: color,
        };
        return {
          x: seeded(seed, i, 1) * (w / 2 + 0.3 * h),
          y: seeded(seed, i, 2) * h * 0.85,
          starCommand,
        };
      });
      return {
        layer: "above",
        draw: (on, _progress, timeMs) => {
          const commands: Command[] = [];
          for (let i = 0; i < stars.length; i++) {
            const star = stars[i]!;
            const elapsed = timeMs - g.startMs - i * 45;
            const cycle = elapsed < 650 ? elapsed : (elapsed - 650) % 1100;
            const life = clamp01(cycle / 650);
            const grow = Math.sin(Math.PI * life);
            commands.push(
              {
                op: "push",
                x: star.x,
                y: star.y,
                scaleX: grow,
                scaleY: grow,
                rotation: life * 120,
                opacity: on && life > 0 && life < 1 ? 1 : 0,
              },
              star.starCommand,
              popCommand,
            );
          }
          return commands;
        },
      };
    }
    case "progress":
      return null;
  }
};
