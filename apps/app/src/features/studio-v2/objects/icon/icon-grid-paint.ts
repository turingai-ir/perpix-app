import { iconPath2D, type IconCatalog } from "./icon-catalog";

export const CELL = 56;
export const GAP = 8;
const ICON_SIZE = 24;
const RADIUS = 10;
const VIEWBOX = 256;
export const MAX_PIXEL_RATIO = 2;

/** How the tiles are laid out in a view of a given width. */
export interface GridLayout {
  width: number;
  columns: number;
  cellWidth: number;
  rowCount: number;
}

export function gridLayout(width: number, count: number): GridLayout {
  const columns = Math.max(1, Math.floor((width + GAP) / (CELL + GAP)));
  const cellWidth = (width - GAP * (columns - 1)) / columns;
  return { width, columns, cellWidth, rowCount: Math.ceil(count / columns) };
}

interface PaintInput {
  context: CanvasRenderingContext2D;
  layout: GridLayout;
  height: number;
  scrollTop: number;
  icons: readonly { name: string }[];
  catalog: IconCatalog;
  hovered: number | null;
  focused: number | null;
  /** The tiles take the text colour, so they follow the theme and the language's direction. */
  style: CSSStyleDeclaration;
}

/** Paints the rows in view, with the browser's own `Path2D`. */
export function paintIconGrid({
  context,
  layout: { width, columns, cellWidth, rowCount },
  height,
  scrollTop,
  icons,
  catalog,
  hovered,
  focused,
  style,
}: PaintInput) {
  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const color = style.color;
  const ring = style.getPropertyValue("--ring").trim() || "#8b5cf6";
  const rtl = style.direction === "rtl";
  const scale = ICON_SIZE / VIEWBOX;
  const firstRow = Math.max(0, Math.floor(scrollTop / (CELL + GAP)));
  const lastRow = Math.min(
    rowCount - 1,
    Math.ceil((scrollTop + height) / (CELL + GAP)),
  );

  for (let row = firstRow; row <= lastRow; row++) {
    for (let column = 0; column < columns; column++) {
      const index = row * columns + column;
      const icon = icons[index];
      if (!icon) break;
      const x = (rtl ? columns - 1 - column : column) * (cellWidth + GAP);
      const y = row * (CELL + GAP) - scrollTop;

      context.fillStyle = color;
      context.globalAlpha = index === hovered ? 0.14 : 0.06;
      context.beginPath();
      context.roundRect(x, y, cellWidth, CELL, RADIUS);
      context.fill();

      const path = iconPath2D(catalog, icon.name);
      if (path) {
        context.globalAlpha = 1;
        context.save();
        context.translate(
          x + (cellWidth - ICON_SIZE) / 2,
          y + (CELL - ICON_SIZE) / 2,
        );
        context.scale(scale, scale);
        context.fill(path);
        context.restore();
      }

      if (index === focused) {
        context.globalAlpha = 1;
        context.strokeStyle = ring;
        context.lineWidth = 2;
        context.beginPath();
        context.roundRect(x + 1, y + 1, cellWidth - 2, CELL - 2, RADIUS);
        context.stroke();
      }
    }
  }
  context.globalAlpha = 1;
}

/**
 * The tile at a point of the grid, measured from its start corner with the scroll added in, if the point is on a
 * tile and not in the gap between.
 */
export function iconIndexAt(
  { columns, cellWidth }: GridLayout,
  x: number,
  y: number,
  rtl: boolean,
  count: number,
): number | null {
  const visualColumn = Math.floor(x / (cellWidth + GAP));
  const column = rtl ? columns - 1 - visualColumn : visualColumn;
  const row = Math.floor(y / (CELL + GAP));
  if (x - visualColumn * (cellWidth + GAP) > cellWidth) return null;
  if (y - row * (CELL + GAP) > CELL) return null;
  const index = row * columns + column;
  if (visualColumn >= columns || column < 0 || index >= count) return null;
  return index;
}
