import type { Command, Paint, Stroke } from "./display-list";

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

interface Open {
  /** Where the group's contents are drawn; a blurred group has a picture of its own. */
  inner: Ctx;
  outer: Ctx;
  clipped: boolean;
  blur?: {
    canvas: HTMLCanvasElement | OffscreenCanvas;
    radius: number;
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

const makeCanvas = (width: number, height: number) => {
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  return new OffscreenCanvas(width, height);
};

type Surface = HTMLCanvasElement | OffscreenCanvas;
const spare: Record<string, Surface[]> = {};

/** A blur group's picture is the same size every frame: the canvas of the last frame is used again, not made anew. */
const takeCanvas = (width: number, height: number) => {
  const reused = spare[`${width}x${height}`]?.pop();
  return reused ?? makeCanvas(width, height);
};

/** Forgets the spare canvases (tests make their own fakes). */
export const clearCanvasPool = () => {
  for (const key of Object.keys(spare)) delete spare[key];
};

const SPARE_LIMIT = 2;
const MAX_POOL_KEYS = 8;

const giveCanvas = (canvas: Surface, width: number, height: number) => {
  const key = `${width}x${height}`;
  let list = spare[key];
  if (!list) {
    const keys = Object.keys(spare);
    if (keys.length >= MAX_POOL_KEYS && keys[0]) {
      delete spare[keys[0]];
    }
    list = spare[key] = [];
  }
  if (list.length < SPARE_LIMIT) list.push(canvas);
};

const applyStroke = (ctx: Ctx, stroke: Stroke) => {
  if (stroke.width <= 0) return;
  if (stroke.dash?.length) ctx.setLineDash(stroke.dash);
  ctx.lineDashOffset = stroke.dashOffset ?? 0;
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  if (stroke.cap) ctx.lineCap = stroke.cap;
  if (stroke.join) ctx.lineJoin = stroke.join;
  ctx.stroke();
  if (stroke.dash?.length) ctx.setLineDash([]);
};

const fillAndStroke = (ctx: Ctx, fill?: string, stroke?: Stroke) => {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) applyStroke(ctx, stroke);
};

const roundedRect = (
  ctx: Ctx,
  width: number,
  height: number,
  radius: number,
) => {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  if (r > 0 && typeof ctx.roundRect === "function") {
    ctx.roundRect(0, 0, width, height, r);
  } else if (r > 0) {
    ctx.moveTo(r, 0);
    ctx.lineTo(width - r, 0);
    ctx.arcTo(width, 0, width, r, r);
    ctx.lineTo(width, height - r);
    ctx.arcTo(width, height, width - r, height, r);
    ctx.lineTo(r, height);
    ctx.arcTo(0, height, 0, height - r, r);
    ctx.lineTo(0, r);
    ctx.arcTo(0, 0, r, 0, r);
    ctx.closePath();
  } else {
    ctx.rect(0, 0, width, height);
  }
};

const toStyle = (ctx: Ctx, paint: Paint): string | CanvasGradient => {
  if (typeof paint === "string") return paint;
  const gradient = ctx.createLinearGradient(
    paint.from.x,
    paint.from.y,
    paint.to.x,
    paint.to.y,
  );
  for (const [at, color] of paint.stops) gradient.addColorStop(at, color);
  return gradient;
};

const drawText = (
  ctx: Ctx,
  command: Extract<Command, { op: "text" }>,
  light: boolean,
) => {
  const { text, font, direction, lineHeight, shadow } = command;
  if (!text) return;
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.direction = direction;
  ctx.fillStyle = toStyle(ctx, command.fill);
  const stroke = command.stroke;
  if (stroke && stroke.width > 0) {
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineJoin = stroke.join;
  }
  const setShadow = (on: boolean) => {
    ctx.shadowColor = on && shadow ? shadow.color : "transparent";
    ctx.shadowBlur = on && shadow ? shadow.blur * (light ? 0.5 : 1) : 0;
    ctx.shadowOffsetX = on && shadow ? shadow.offsetX : 0;
    ctx.shadowOffsetY = on && shadow ? shadow.offsetY : 0;
  };
  text.split("\n").forEach((line, i) => {
    const y = i * lineHeight + lineHeight / 2;
    if (stroke && stroke.width > 0) {
      setShadow(command.shadowOnStroke);
      ctx.strokeText(line, 0, y);
    }
    setShadow(true);
    ctx.fillText(line, 0, y);
  });
};

/**
 * Draws a list of commands on a canvas, in the canvas's own pixels. Nothing is
 * decided here: every size and colour came with the commands.
 */
const resample = (
  source: CanvasImageSource,
  size: { w: number; h: number },
): Surface => {
  const canvas = takeCanvas(size.w, size.h);
  const target = canvas.getContext("2d") as Ctx;
  target.clearRect(0, 0, size.w, size.h);
  target.imageSmoothingEnabled = true;
  target.imageSmoothingQuality = "high";
  target.drawImage(source, 0, 0, size.w, size.h);
  return canvas;
};

const supportsFilter = (ctx: Ctx) => "filter" in ctx;

/**
 * Blur for engines without `ctx.filter` (WebKit): shrink the picture so the
 * blur radius becomes about one pixel, then stretch it back with smoothing.
 * It is an approximation of a Gaussian, enough for the short blur transitions.
 */
const drawBlurredByScaling = (
  ctx: Ctx,
  source: CanvasImageSource,
  radius: number,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  const m = ctx.getTransform();
  const deviceRadius = radius * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
  // Halving in steps averages every pixel; one big jump would skip most of them.
  const steps = Math.min(
    6,
    Math.max(1, Math.round(Math.log2(deviceRadius + 1)) + 2),
  );
  const sizes = [
    { w: Math.max(1, Math.round(width)), h: Math.max(1, Math.round(height)) },
  ];
  for (let i = 0; i < steps; i++) {
    const last = sizes[sizes.length - 1];
    sizes.push({
      w: Math.max(1, Math.ceil(last.w / 2)),
      h: Math.max(1, Math.ceil(last.h / 2)),
    });
  }
  let from: CanvasImageSource = source;
  let borrowed: { canvas: Surface; w: number; h: number } | undefined;
  for (let i = 1; i < sizes.length; i++) {
    const nextSize = sizes[i]!;
    const next = resample(from, nextSize);
    if (borrowed) giveCanvas(borrowed.canvas, borrowed.w, borrowed.h);
    borrowed = { canvas: next, w: nextSize.w, h: nextSize.h };
    from = next as CanvasImageSource;
  }
  for (let i = sizes.length - 2; i >= 1; i--) {
    const nextSize = sizes[i]!;
    const next = resample(from, nextSize);
    if (borrowed) giveCanvas(borrowed.canvas, borrowed.w, borrowed.h);
    borrowed = { canvas: next, w: nextSize.w, h: nextSize.h };
    from = next as CanvasImageSource;
  }
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(from, x, y, width, height);
  ctx.restore();
  if (borrowed) giveCanvas(borrowed.canvas, borrowed.w, borrowed.h);
};

const drawBlurred = (
  ctx: Ctx,
  canvas: unknown,
  radius: number,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  const image = canvas as CanvasImageSource;
  if (radius <= 0) {
    ctx.drawImage(image, x, y, width, height);
  } else if (supportsFilter(ctx)) {
    ctx.filter = `blur(${radius}px)`;
    ctx.drawImage(image, x, y, width, height);
    ctx.filter = "none";
  } else {
    drawBlurredByScaling(ctx, image, radius, x, y, width, height);
  }
};

export interface ExecuteOptions {
  /** Draws the subject of the picture `source` on `ctx`, in the canvas's own pixels. Without it a `cutout` draws nothing. */
  cutout?: (ctx: Ctx, source: string) => void;
  /** A weak phone: shadows and blur transitions are drawn at half their radius, which costs a good deal less. */
  light?: boolean;
}

export const executeCommands = (
  ctx: Ctx,
  commands: readonly Command[],
  options: ExecuteOptions = {},
) => {
  const open: Open[] = [];
  let current: Ctx = ctx;
  // How many groups deep inside one that draws nothing.
  let hidden = 0;

  for (const command of commands) {
    if (hidden > 0) {
      if (command.op === "push") hidden++;
      else if (command.op === "pop") hidden--;
      continue;
    }
    switch (command.op) {
      case "push": {
        const alpha = command.opacity ?? 1;
        if (alpha <= 0) {
          hidden = 1;
          break;
        }
        const outer = current;
        outer.save();
        outer.globalAlpha *= alpha;
        outer.translate(command.x ?? 0, command.y ?? 0);
        if (command.rotation) outer.rotate((command.rotation * Math.PI) / 180);
        if (command.skewX) outer.transform(1, 0, command.skewX, 1, 0, 0);
        const sx = command.scaleX ?? 1;
        const sy = command.scaleY ?? 1;
        if (sx !== 1 || sy !== 1) outer.scale(sx, sy);
        if (command.offsetX || command.offsetY) {
          outer.translate(-(command.offsetX ?? 0), -(command.offsetY ?? 0));
        }
        const entry: Open = { inner: outer, outer, clipped: false };
        if (command.blur) {
          const { radius, bounds } = command.blur;
          const width = Math.max(1, bounds.width);
          const height = Math.max(1, bounds.height);
          const canvas = takeCanvas(Math.round(width), Math.round(height));
          const inner = canvas.getContext("2d") as Ctx;
          inner.setTransform(1, 0, 0, 1, -bounds.x, -bounds.y);
          inner.clearRect(bounds.x, bounds.y, width, height);
          entry.inner = inner;
          entry.blur = {
            canvas,
            radius,
            x: bounds.x,
            y: bounds.y,
            width,
            height,
          };
        }
        if (command.clip) {
          const { x, y, width, height } = command.clip;
          entry.inner.save();
          entry.inner.beginPath();
          entry.inner.rect(x, y, width, height);
          entry.inner.clip();
          entry.clipped = true;
        }
        open.push(entry);
        current = entry.inner;
        break;
      }
      case "pop": {
        const entry = open.pop();
        if (!entry) break;
        if (entry.clipped) entry.inner.restore();
        if (entry.blur) {
          const { canvas, radius, x, y, width, height } = entry.blur;
          drawBlurred(
            entry.outer,
            canvas,
            options.light ? radius / 2 : radius,
            x,
            y,
            width,
            height,
          );
          giveCanvas(canvas, Math.round(width), Math.round(height));
        }
        entry.outer.restore();
        current = entry.outer;
        break;
      }
      case "rect": {
        if (command.width <= 0 || command.height <= 0) break;
        roundedRect(
          current,
          command.width,
          command.height,
          command.radius ?? 0,
        );
        fillAndStroke(current, command.fill, command.stroke);
        break;
      }
      case "ellipse": {
        if (command.radiusX <= 0 || command.radiusY <= 0) break;
        current.beginPath();
        current.ellipse(
          0,
          0,
          command.radiusX,
          command.radiusY,
          0,
          0,
          Math.PI * 2,
        );
        fillAndStroke(current, command.fill, command.stroke);
        break;
      }
      case "polyline": {
        const { points } = command;
        if (points.length < 4) break;
        current.beginPath();
        current.moveTo(points[0]!, points[1]!);
        for (let i = 2; i < points.length; i += 2) {
          current.lineTo(points[i]!, points[i + 1]!);
        }
        applyStroke(current, command.stroke);
        break;
      }
      case "star": {
        if (command.outer <= 0) break;
        current.beginPath();
        for (let i = 0; i < command.points * 2; i++) {
          const r = i % 2 === 0 ? command.outer : command.inner;
          const a = (i * Math.PI) / command.points - Math.PI / 2;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) current.moveTo(px, py);
          else current.lineTo(px, py);
        }
        current.closePath();
        fillAndStroke(current, command.fill, command.stroke);
        break;
      }
      case "text":
        drawText(current, command, options.light === true);
        break;
      case "cutout":
        options.cutout?.(current, command.source);
        break;
    }
  }
};
