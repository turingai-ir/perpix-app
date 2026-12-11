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

const drawText = (ctx: Ctx, command: Extract<Command, { op: "text" }>) => {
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
    ctx.shadowBlur = on && shadow ? shadow.blur : 0;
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
export const executeCommands = (ctx: Ctx, commands: readonly Command[]) => {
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
          const canvas = makeCanvas(Math.round(width), Math.round(height));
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
          if (radius > 0) entry.outer.filter = `blur(${radius}px)`;
          entry.outer.drawImage(
            canvas as CanvasImageSource,
            x,
            y,
            width,
            height,
          );
          if (radius > 0) entry.outer.filter = "none";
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
        drawText(current, command);
        break;
    }
  }
};
