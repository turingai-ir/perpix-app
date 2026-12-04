/** What is behind every object: one colour, or a straight blend of two at an angle. */
export type Background =
  | { kind: "color"; color: string }
  | { kind: "gradient"; from: string; to: string; angle: number };

export const DEFAULT_BACKGROUND: Background = {
  kind: "color",
  color: "#ffffff",
};

const HEX = /^#[0-9a-f]{6}$/i;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;
const hex = (value: unknown): string | null =>
  typeof value === "string" && HEX.test(value) ? value.toLowerCase() : null;

/** A stored background, or white for a design from before there were any, or one that cannot be read. */
export function parseBackground(raw: unknown): Background {
  if (!isRecord(raw)) return DEFAULT_BACKGROUND;
  if (raw.kind === "color") {
    const color = hex(raw.color);
    return color ? { kind: "color", color } : DEFAULT_BACKGROUND;
  }
  if (raw.kind === "gradient") {
    const from = hex(raw.from);
    const to = hex(raw.to);
    const angle =
      typeof raw.angle === "number" && Number.isFinite(raw.angle)
        ? ((raw.angle % 360) + 360) % 360
        : 180;
    if (from && to) return { kind: "gradient", from, to, angle };
  }
  return DEFAULT_BACKGROUND;
}

/** The background as CSS, for the paper on screen. */
export function backgroundCss(background: Background): string {
  if (background.kind === "color") return background.color;
  const { from, to, angle } = background;
  return `linear-gradient(${angle}deg, ${from}, ${to})`;
}

type Painter = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/**
 * Paints the background over `width` by `height`, the same as the CSS: a CSS gradient's line runs through the
 * middle at its angle (0 is upwards, clockwise) and is just long enough to reach the corners.
 */
export function paintBackground(
  painter: Painter,
  background: Background,
  width: number,
  height: number,
) {
  if (background.kind === "color") {
    painter.fillStyle = background.color;
  } else {
    const radians = (background.angle * Math.PI) / 180;
    const dx = Math.sin(radians);
    const dy = -Math.cos(radians);
    const half = (Math.abs(width * dx) + Math.abs(height * dy)) / 2;
    const gradient = painter.createLinearGradient(
      width / 2 - dx * half,
      height / 2 - dy * half,
      width / 2 + dx * half,
      height / 2 + dy * half,
    );
    gradient.addColorStop(0, background.from);
    gradient.addColorStop(1, background.to);
    painter.fillStyle = gradient;
  }
  painter.fillRect(0, 0, width, height);
}

/** Ready-made backgrounds for the panel: calm solids first, then blends. */
export const BACKGROUND_COLORS = [
  "#ffffff",
  "#f5f5f4",
  "#111827",
  "#000000",
  "#fde68a",
  "#fecaca",
  "#bbf7d0",
  "#bfdbfe",
  "#ddd6fe",
  "#f97316",
  "#ef4444",
  "#22c55e",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
] as const;

export const BACKGROUND_GRADIENTS: readonly Background[] = [
  { kind: "gradient", from: "#8b5cf6", to: "#ec4899", angle: 135 },
  { kind: "gradient", from: "#3b82f6", to: "#06b6d4", angle: 135 },
  { kind: "gradient", from: "#f97316", to: "#facc15", angle: 135 },
  { kind: "gradient", from: "#22c55e", to: "#14b8a6", angle: 135 },
  { kind: "gradient", from: "#0f172a", to: "#334155", angle: 180 },
  { kind: "gradient", from: "#fdf2f8", to: "#e0e7ff", angle: 180 },
  { kind: "gradient", from: "#111827", to: "#7c3aed", angle: 160 },
  { kind: "gradient", from: "#fef3c7", to: "#fca5a5", angle: 45 },
];

export const sameBackground = (a: Background, b: Background) =>
  JSON.stringify(a) === JSON.stringify(b);
