/**
 * Pure Canvas 2D scene-graph replacing Konva inside `@perpix/caption-renderer`.
 * Runs identically on the main thread and inside Web Workers (`OffscreenCanvas`) with zero external dependencies.
 */

export const Blur = Symbol("Blur");

export const Konva = {
  pixelRatio: 1,
  autoDrawEnabled: false,
  Util: {
    createCanvasElement: (): HTMLCanvasElement => {
      if (typeof document !== "undefined") {
        return document.createElement("canvas");
      }
      return Object.assign(new OffscreenCanvas(1, 1), {
        style: {},
      }) as unknown as HTMLCanvasElement;
    },
  },
};

export interface NodeConfig {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  scaleX?: number;
  scaleY?: number;
  rotation?: number;
  skewX?: number;
  opacity?: number;
  visible?: boolean;
  offsetX?: number;
  offsetY?: number;
  listening?: boolean;
  [key: string]: unknown;
}

export class Node {
  attrs: NodeConfig;
  parent: Group | null = null;
  private cachedCanvas: HTMLCanvasElement | null = null;
  private cacheBounds: {
    x: number;
    y: number;
    width: number;
    height: number;
    pixelRatio: number;
  } | null = null;
  private activeFilters: unknown[] = [];

  constructor(config: NodeConfig = {}) {
    this.attrs = { ...config };
  }

  private prop<K extends keyof NodeConfig>(
    key: K,
    fallback: NonNullable<NodeConfig[K]>,
  ): NonNullable<NodeConfig[K]>;
  private prop<K extends keyof NodeConfig>(
    key: K,
    fallback: NonNullable<NodeConfig[K]>,
    value: NodeConfig[K],
  ): this;
  private prop<K extends keyof NodeConfig>(
    key: K,
    fallback: NonNullable<NodeConfig[K]>,
    value?: NodeConfig[K],
  ): NonNullable<NodeConfig[K]> | this {
    if (value === undefined) {
      const current = this.attrs[key];
      return (current === undefined ? fallback : current) as NonNullable<
        NodeConfig[K]
      >;
    }
    this.attrs[key] = value;
    return this;
  }

  x(): number;
  x(v: number): this;
  x(v?: number): number | this {
    return v === undefined ? this.prop("x", 0) : this.prop("x", 0, v);
  }
  y(): number;
  y(v: number): this;
  y(v?: number): number | this {
    return v === undefined ? this.prop("y", 0) : this.prop("y", 0, v);
  }
  width(): number;
  width(v: number): this;
  width(v?: number): number | this {
    return v === undefined ? this.prop("width", 0) : this.prop("width", 0, v);
  }
  height(): number;
  height(v: number): this;
  height(v?: number): number | this {
    return v === undefined
      ? this.prop("height", 0)
      : this.prop("height", 0, v);
  }
  scaleX(): number;
  scaleX(v: number): this;
  scaleX(v?: number): number | this {
    return v === undefined
      ? this.prop("scaleX", 1)
      : this.prop("scaleX", 1, v);
  }
  scaleY(): number;
  scaleY(v: number): this;
  scaleY(v?: number): number | this {
    return v === undefined
      ? this.prop("scaleY", 1)
      : this.prop("scaleY", 1, v);
  }
  scale(): { x: number; y: number };
  scale(pos: { x: number; y: number }): this;
  scale(pos?: { x: number; y: number }) {
    if (!pos) return { x: this.scaleX(), y: this.scaleY() };
    this.attrs.scaleX = pos.x;
    this.attrs.scaleY = pos.y;
    return this;
  }
  rotation(): number;
  rotation(v: number): this;
  rotation(v?: number): number | this {
    return v === undefined
      ? this.prop("rotation", 0)
      : this.prop("rotation", 0, v);
  }
  skewX(): number;
  skewX(v: number): this;
  skewX(v?: number): number | this {
    return v === undefined ? this.prop("skewX", 0) : this.prop("skewX", 0, v);
  }
  opacity(): number;
  opacity(v: number): this;
  opacity(v?: number): number | this {
    return v === undefined
      ? this.prop("opacity", 1)
      : this.prop("opacity", 1, v);
  }
  visible(): boolean;
  visible(v: boolean): this;
  visible(v?: boolean): boolean | this {
    return v === undefined
      ? this.prop("visible", true)
      : this.prop("visible", true, v);
  }
  offsetX(): number;
  offsetX(v: number): this;
  offsetX(v?: number): number | this {
    return v === undefined
      ? this.prop("offsetX", 0)
      : this.prop("offsetX", 0, v);
  }
  offsetY(): number;
  offsetY(v: number): this;
  offsetY(v?: number): number | this {
    return v === undefined
      ? this.prop("offsetY", 0)
      : this.prop("offsetY", 0, v);
  }
  offset(): { x: number; y: number };
  offset(pos: { x: number; y: number }): this;
  offset(pos?: { x: number; y: number }) {
    if (!pos) return { x: this.offsetX(), y: this.offsetY() };
    this.attrs.offsetX = pos.x;
    this.attrs.offsetY = pos.y;
    return this;
  }
  dash(v?: number[]) {
    if (v === undefined) return (this.attrs.dash as number[] | undefined) ?? [];
    this.attrs.dash = v;
    return this;
  }
  dashOffset(v?: number) {
    return v === undefined
      ? ((this.attrs.dashOffset as number | undefined) ?? 0)
      : ((this.attrs.dashOffset = v), this);
  }
  blurRadius(): number;
  blurRadius(v: number): this;
  blurRadius(v?: number): number | this {
    return v === undefined
      ? ((this.attrs.blurRadius as number | undefined) ?? 0)
      : ((this.attrs.blurRadius = v), this);
  }
  position(pos?: { x: number; y: number }) {
    if (!pos) return { x: this.x(), y: this.y() };
    this.attrs.x = pos.x;
    this.attrs.y = pos.y;
    return this;
  }
  setAttrs(attrs: NodeConfig) {
    Object.assign(this.attrs, attrs);
    return this;
  }
  getParent() {
    return this.parent;
  }
  filters(list?: unknown[]) {
    if (list === undefined) return this.activeFilters;
    this.activeFilters = list;
    return this;
  }
  isCached() {
    return this.cachedCanvas !== null;
  }
  clearCache() {
    if (this.cachedCanvas) {
      this.cachedCanvas.width = 0;
      this.cachedCanvas.height = 0;
      this.cachedCanvas = null;
    }
    this.cacheBounds = null;
  }
  cache(opts?: {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    pixelRatio?: number;
  }) {
    const bx = opts?.x ?? 0;
    const by = opts?.y ?? 0;
    const bw = Math.max(1, opts?.width ?? (this.width() || 1));
    const bh = Math.max(1, opts?.height ?? (this.height() || 1));
    const ratio = opts?.pixelRatio ?? Konva.pixelRatio;
    const canvas = this.cachedCanvas ?? Konva.Util.createCanvasElement();
    canvas.width = Math.max(1, Math.round(bw * ratio));
    canvas.height = Math.max(1, Math.round(bh * ratio));
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D | null;
    if (ctx) {
      ctx.setTransform(ratio, 0, 0, ratio, -bx * ratio, -by * ratio);
      ctx.clearRect(bx, by, bw, bh);
      this.drawContent(ctx);
    }
    this.cachedCanvas = canvas;
    this.cacheBounds = { x: bx, y: by, width: bw, height: bh, pixelRatio: ratio };
    return this;
  }
  destroy() {
    this.clearCache();
    if (this.parent) {
      const idx = this.parent.children.indexOf(this);
      if (idx >= 0) this.parent.children.splice(idx, 1);
      this.parent = null;
    }
  }

  render(ctx: CanvasRenderingContext2D) {
    if (!this.visible()) return;
    const alpha = this.opacity();
    if (alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(this.x(), this.y());
    const rot = this.rotation();
    if (rot !== 0) ctx.rotate((rot * Math.PI) / 180);
    const skew = this.skewX();
    if (skew !== 0) ctx.transform(1, 0, skew, 1, 0, 0);
    const sx = this.scaleX();
    const sy = this.scaleY();
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    const ox = this.offsetX();
    const oy = this.offsetY();
    if (ox !== 0 || oy !== 0) ctx.translate(-ox, -oy);

    if (this.cachedCanvas && this.cacheBounds) {
      const blur = this.activeFilters.includes(Blur) ? this.blurRadius() : 0;
      if (blur > 0) ctx.filter = `blur(${blur}px)`;
      ctx.drawImage(
        this.cachedCanvas,
        this.cacheBounds.x,
        this.cacheBounds.y,
        this.cacheBounds.width,
        this.cacheBounds.height,
      );
      if (blur > 0) ctx.filter = "none";
    } else {
      this.drawContent(ctx);
    }
    ctx.restore();
  }

  protected drawContent(_ctx: CanvasRenderingContext2D) {}
}

export class Group extends Node {
  children: Node[] = [];

  constructor(
    config: NodeConfig & {
      clipFunc?: (context: CanvasRenderingContext2D) => void;
    } = {},
  ) {
    super(config);
  }

  clipFunc(fn?: (context: CanvasRenderingContext2D) => void) {
    if (fn === undefined)
      return this.attrs.clipFunc as
        | ((context: CanvasRenderingContext2D) => void)
        | undefined;
    this.attrs.clipFunc = fn;
    return this;
  }

  add(...nodes: Node[]) {
    for (const node of nodes) {
      node.parent = this;
      this.children.push(node);
    }
    return this;
  }

  override destroy() {
    for (const child of [...this.children]) child.destroy();
    super.destroy();
  }

  protected override drawContent(ctx: CanvasRenderingContext2D) {
    const clipFunc = this.attrs.clipFunc as
      | ((context: CanvasRenderingContext2D) => void)
      | undefined;
    if (clipFunc) {
      ctx.save();
      ctx.beginPath();
      clipFunc(ctx);
      ctx.clip();
    }
    for (const child of this.children) {
      child.render(ctx);
    }
    if (clipFunc) ctx.restore();
  }
}

export class Layer extends Group {
  private readonly canvasElement = Konva.Util.createCanvasElement();
  private pixelRatioValue = 1;
  private logicalWidth = 300;
  private logicalHeight = 150;

  getCanvas() {
    return {
      setPixelRatio: (ratio: number) => {
        this.pixelRatioValue = ratio;
        this.syncCanvasSize();
      },
      setSize: (w: number, h: number) => {
        this.logicalWidth = w;
        this.logicalHeight = h;
        this.syncCanvasSize();
      },
    };
  }

  private syncCanvasSize() {
    this.canvasElement.width = Math.max(
      1,
      Math.round(this.logicalWidth * this.pixelRatioValue),
    );
    this.canvasElement.height = Math.max(
      1,
      Math.round(this.logicalHeight * this.pixelRatioValue),
    );
  }

  getNativeCanvasElement() {
    return this.canvasElement;
  }

  drawScene() {
    const ctx = this.canvasElement.getContext(
      "2d",
    ) as CanvasRenderingContext2D | null;
    if (!ctx) return;
    ctx.setTransform(
      this.pixelRatioValue,
      0,
      0,
      this.pixelRatioValue,
      0,
      0,
    );
    ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);
    for (const child of this.children) {
      child.render(ctx);
    }
  }

  batchDraw() {
    this.drawScene();
    return this;
  }
}

export class Stage {
  private readonly layers: Layer[] = [];
  constructor(
    public readonly config: {
      container: HTMLElement;
      width: number;
      height: number;
    },
  ) {}
  add(layer: Layer) {
    layer.getCanvas().setSize(this.config.width, this.config.height);
    this.layers.push(layer);
    this.config.container.appendChild(layer.getNativeCanvasElement());
  }
  destroy() {
    for (const layer of this.layers) {
      layer.getNativeCanvasElement().remove();
      layer.destroy();
    }
    this.layers.length = 0;
  }
}

const applyStroke = (ctx: CanvasRenderingContext2D, attrs: NodeConfig) => {
  const stroke = attrs.stroke as string | undefined;
  const strokeWidth = (attrs.strokeWidth as number | undefined) ?? 0;
  if (!stroke || strokeWidth <= 0) return;
  const dash = attrs.dash as number[] | undefined;
  if (dash?.length) ctx.setLineDash(dash);
  ctx.lineDashOffset = (attrs.dashOffset as number | undefined) ?? 0;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = strokeWidth;
  if (attrs.lineCap) ctx.lineCap = attrs.lineCap as CanvasLineCap;
  if (attrs.lineJoin) ctx.lineJoin = attrs.lineJoin as CanvasLineJoin;
  ctx.stroke();
  if (dash?.length) ctx.setLineDash([]);
};

export class Shape extends Node {
  protected override drawContent(ctx: CanvasRenderingContext2D) {
    const sceneFunc = this.attrs.sceneFunc as
      | ((context: CanvasRenderingContext2D, shape: Shape) => void)
      | undefined;
    sceneFunc?.(ctx, this);
  }
}

export class Rect extends Node {
  protected override drawContent(ctx: CanvasRenderingContext2D) {
    const w = this.width();
    const h = this.height();
    if (w <= 0 || h <= 0) return;
    const r = Math.min(
      (this.attrs.cornerRadius as number | undefined) ?? 0,
      w / 2,
      h / 2,
    );
    ctx.beginPath();
    if (r > 0 && typeof ctx.roundRect === "function") {
      ctx.roundRect(0, 0, w, h, r);
    } else if (r > 0) {
      ctx.moveTo(r, 0);
      ctx.lineTo(w - r, 0);
      ctx.arcTo(w, 0, w, r, r);
      ctx.lineTo(w, h - r);
      ctx.arcTo(w, h, w - r, h, r);
      ctx.lineTo(r, h);
      ctx.arcTo(0, h, 0, h - r, r);
      ctx.lineTo(0, r);
      ctx.arcTo(0, 0, r, 0, r);
      ctx.closePath();
    } else {
      ctx.rect(0, 0, w, h);
    }
    if (this.attrs.fill) {
      ctx.fillStyle = this.attrs.fill as string;
      ctx.fill();
    }
    applyStroke(ctx, this.attrs);
  }
}

export class Ellipse extends Node {
  protected override drawContent(ctx: CanvasRenderingContext2D) {
    const rx = (this.attrs.radiusX as number | undefined) ?? 0;
    const ry = (this.attrs.radiusY as number | undefined) ?? 0;
    if (rx <= 0 || ry <= 0) return;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    if (this.attrs.fill) {
      ctx.fillStyle = this.attrs.fill as string;
      ctx.fill();
    }
    applyStroke(ctx, this.attrs);
  }
}

export class Line extends Node {
  protected override drawContent(ctx: CanvasRenderingContext2D) {
    const points = (this.attrs.points as number[] | undefined) ?? [];
    if (points.length < 4) return;
    ctx.beginPath();
    ctx.moveTo(points[0]!, points[1]!);
    for (let i = 2; i < points.length; i += 2) {
      ctx.lineTo(points[i]!, points[i + 1]!);
    }
    applyStroke(ctx, this.attrs);
  }
}

export class Star extends Node {
  protected override drawContent(ctx: CanvasRenderingContext2D) {
    const numPoints = (this.attrs.numPoints as number | undefined) ?? 4;
    const inner = (this.attrs.innerRadius as number | undefined) ?? 0;
    const outer = (this.attrs.outerRadius as number | undefined) ?? 0;
    if (outer <= 0) return;
    ctx.beginPath();
    for (let i = 0; i < numPoints * 2; i += 1) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / numPoints - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (this.attrs.fill) {
      ctx.fillStyle = this.attrs.fill as string;
      ctx.fill();
    }
    applyStroke(ctx, this.attrs);
  }
}

export interface TextConfig extends NodeConfig {
  text?: string;
  fontFamily?: string;
  fontStyle?: string;
  fontSize?: number;
  lineHeight?: number;
  direction?: "ltr" | "rtl" | "inherit";
  letterSpacing?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  fillAfterStrokeEnabled?: boolean;
  lineJoin?: CanvasLineJoin;
  shadowEnabled?: boolean;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffset?: { x: number; y: number };
  shadowOpacity?: number;
  shadowForStrokeEnabled?: boolean;
  wrap?: string;
}

let measureCtx: CanvasRenderingContext2D | null = null;
const getMeasureCtx = (): CanvasRenderingContext2D | null => {
  if (measureCtx) return measureCtx;
  measureCtx = Konva.Util.createCanvasElement().getContext(
    "2d",
  ) as CanvasRenderingContext2D | null;
  return measureCtx;
};

export class Text extends Node {
  private measuredW = 0;
  private measuredH = 0;
  private measuredKey = "";

  constructor(config: TextConfig = {}) {
    super(config);
    this.measure();
  }

  private fontString(): string {
    const size = (this.attrs.fontSize as number | undefined) ?? 16;
    const family =
      (this.attrs.fontFamily as string | undefined) ?? "sans-serif";
    const style = (this.attrs.fontStyle as string | undefined) ?? "normal";
    return `${style} ${size}px ${family}`;
  }

  private measure() {
    const text = (this.attrs.text as string | undefined) ?? "";
    const size = (this.attrs.fontSize as number | undefined) ?? 16;
    const lh = (this.attrs.lineHeight as number | undefined) ?? 1;
    const spacing = (this.attrs.letterSpacing as number | undefined) ?? 0;
    const key = `${text}|${this.fontString()}|${lh}|${spacing}`;
    if (key === this.measuredKey) return;
    this.measuredKey = key;
    const ctx = getMeasureCtx();
    if (!ctx || !text) {
      this.measuredW = 0;
      this.measuredH = size * lh;
      return;
    }
    ctx.font = this.fontString();
    ctx.direction =
      (this.attrs.direction as CanvasDirection | undefined) ?? "inherit";
    const lines = text.split("\n");
    let maxW = 0;
    for (const line of lines) {
      const m = ctx.measureText(line);
      const extra = spacing > 0 ? Math.max(0, line.length - 1) * spacing : 0;
      maxW = Math.max(maxW, m.width + extra);
    }
    this.measuredW = maxW;
    this.measuredH = lines.length * size * lh;
  }

  override width(): number;
  override width(v: number): this;
  override width(v?: number): number | this {
    if (v !== undefined) return super.width(v);
    this.measure();
    return (this.attrs.width as number | undefined) ?? this.measuredW;
  }

  override height(): number;
  override height(v: number): this;
  override height(v?: number): number | this {
    if (v !== undefined) return super.height(v);
    this.measure();
    return (this.attrs.height as number | undefined) ?? this.measuredH;
  }

  fillLinearGradientStartPoint(pos?: { x: number; y: number }) {
    if (!pos) {
      return (
        (this.attrs.fillLinearGradientStartPoint as
          | { x: number; y: number }
          | undefined) ?? { x: 0, y: 0 }
      );
    }
    this.attrs.fillLinearGradientStartPoint = pos;
    return this;
  }

  fillLinearGradientEndPoint(pos?: { x: number; y: number }) {
    if (!pos) {
      return (
        (this.attrs.fillLinearGradientEndPoint as
          | { x: number; y: number }
          | undefined) ?? { x: 0, y: this.measuredH }
      );
    }
    this.attrs.fillLinearGradientEndPoint = pos;
    return this;
  }

  fillPriority(v?: string) {
    if (v === undefined)
      return (this.attrs.fillPriority as string | undefined) ?? "color";
    this.attrs.fillPriority = v;
    return this;
  }
  fill(v?: string) {
    if (v === undefined) return this.attrs.fill as string | undefined;
    this.attrs.fill = v;
    return this;
  }
  stroke(v?: string) {
    if (v === undefined) return this.attrs.stroke as string | undefined;
    this.attrs.stroke = v;
    return this;
  }

  protected override drawContent(ctx: CanvasRenderingContext2D) {
    const text = (this.attrs.text as string | undefined) ?? "";
    if (!text) return;
    this.measure();
    const size = (this.attrs.fontSize as number | undefined) ?? 16;
    const lh = ((this.attrs.lineHeight as number | undefined) ?? 1) * size;
    const direction =
      (this.attrs.direction as CanvasDirection | undefined) ?? "inherit";

    ctx.font = this.fontString();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.direction = direction;

    const shadowOn = Boolean(this.attrs.shadowEnabled);
    const shadowForStroke = this.attrs.shadowForStrokeEnabled !== false;
    const applyShadow = (on: boolean) => {
      if (!on || !shadowOn) {
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        return;
      }
      const offset = (this.attrs.shadowOffset as
        | { x: number; y: number }
        | undefined) ?? { x: 0, y: 0 };
      ctx.shadowColor = (this.attrs.shadowColor as string | undefined) ?? "#000";
      ctx.shadowBlur = (this.attrs.shadowBlur as number | undefined) ?? 0;
      ctx.shadowOffsetX = offset.x;
      ctx.shadowOffsetY = offset.y;
    };

    const useGradient =
      this.attrs.fillPriority === "linear-gradient" &&
      Array.isArray(this.attrs.fillLinearGradientColorStops);
    if (useGradient) {
      const start = (this.attrs.fillLinearGradientStartPoint as
        | { x: number; y: number }
        | undefined) ?? { x: 0, y: 0 };
      const end = (this.attrs.fillLinearGradientEndPoint as
        | { x: number; y: number }
        | undefined) ?? { x: 0, y: this.measuredH };
      const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
      const stops = this.attrs.fillLinearGradientColorStops as (
        | number
        | string
      )[];
      for (let i = 0; i + 1 < stops.length; i += 2) {
        grad.addColorStop(Number(stops[i]), String(stops[i + 1]));
      }
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = (this.attrs.fill as string | undefined) ?? "#ffffff";
    }

    const stroke = this.attrs.stroke as string | undefined;
    const strokeWidth = (this.attrs.strokeWidth as number | undefined) ?? 0;
    const hasStroke = Boolean(stroke && strokeWidth > 0);
    if (hasStroke) {
      ctx.strokeStyle = stroke!;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin =
        (this.attrs.lineJoin as CanvasLineJoin | undefined) ?? "round";
    }

    const lines = text.split("\n");
    for (let i = 0; i < lines.length; i += 1) {
      const y = i * lh + lh / 2;
      if (hasStroke) {
        applyShadow(shadowForStroke);
        ctx.strokeText(lines[i]!, 0, y);
      }
      applyShadow(true);
      ctx.fillText(lines[i]!, 0, y);
    }
  }
}
