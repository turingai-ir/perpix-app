import { useEffect, useRef, useState } from "react";

import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { iconPath2D, type IconCatalog } from "./icon-catalog";

export interface GridIcon {
  name: string;
  /** What the icon is called to a person: the search words, also its accessible name. */
  words: string;
}

interface IconCanvasGridProps {
  icons: readonly GridIcon[];
  catalog: IconCatalog;
  onPick: (name: string) => void;
}

const CELL = 56;
const GAP = 8;
const ICON_SIZE = 24;
const RADIUS = 10;
const VIEWBOX = 256;
const MAX_PIXEL_RATIO = 2;
/** Room kept at the inline end for the scrollbar. */
const SCROLLBAR_ROOM = 12;
/** Rows kept ready beyond the edge of the view, for the hidden buttons. */
const OVERSCAN_ROWS = 2;

/**
 * All the icons as one canvas. However many there are, the canvas is only as tall as what is on screen: it stays
 * pinned while the list scrolls under it, and each frame of a scroll paints just the rows in view, with
 * the browser's own `Path2D` and without a single React render. A list of buttons with an inline SVG each would
 * be thousands of DOM nodes to build, style and lay out.
 *
 * A canvas has no controls of its own, so a visually hidden button for each icon near the view carries the
 * keyboard and screen reader use, and the canvas draws the focus ring for the one that has focus.
 */
export function IconCanvasGrid({
  icons,
  catalog,
  onPick,
}: IconCanvasGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [rows, setRows] = useState({ first: 0, last: 0 });
  const frame = useRef(0);

  const width = Math.max(0, size.width - SCROLLBAR_ROOM);
  const columns = Math.max(1, Math.floor((width + GAP) / (CELL + GAP)));
  const cellWidth = (width - GAP * (columns - 1)) / columns;
  const rowCount = Math.ceil(icons.length / columns);
  const totalHeight = Math.max(0, rowCount * (CELL + GAP) - GAP);

  // The size of the view.
  useEffect(() => {
    const viewport = scrollRef.current;
    if (!viewport) return;
    const measure = () =>
      setSize({ width: viewport.clientWidth, height: viewport.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  // Paints the rows in view. Reads the scroll position itself, so a scroll needs no state.
  const draw = () => {
    const canvas = canvasRef.current;
    const viewport = scrollRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !viewport || !context || width === 0) return;
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, size.height);

    // The tiles take the text colour, so they follow the theme and the language's direction.
    const style = getComputedStyle(canvas);
    const color = style.color;
    const ring = style.getPropertyValue("--ring").trim() || "#8b5cf6";
    const rtl = style.direction === "rtl";
    const scale = ICON_SIZE / VIEWBOX;
    const top = viewport.scrollTop;
    const firstRow = Math.max(0, Math.floor(top / (CELL + GAP)));
    const lastRow = Math.min(
      rowCount - 1,
      Math.ceil((top + size.height) / (CELL + GAP)),
    );

    for (let row = firstRow; row <= lastRow; row++) {
      for (let column = 0; column < columns; column++) {
        const index = row * columns + column;
        const icon = icons[index];
        if (!icon) break;
        const x = (rtl ? columns - 1 - column : column) * (cellWidth + GAP);
        const y = row * (CELL + GAP) - top;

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
  };

  // Everything that changes how the grid looks repaints it; the scroll handler below uses the latest of these.
  const paint = useRef(draw);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && width > 0 && size.height > 0) {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      // Setting the size clears the canvas, so it is done only when the size really changed.
      const wanted = [
        Math.round(width * ratio),
        Math.round(size.height * ratio),
      ];
      if (canvas.width !== wanted[0] || canvas.height !== wanted[1]) {
        [canvas.width, canvas.height] = wanted;
      }
    }
    paint.current = draw;
    draw();
    // `draw` is rebuilt every render on purpose, from the values listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [icons, catalog, width, size.height, columns, hovered, focused]);

  const onScroll = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      paint.current();
      const top = scrollRef.current?.scrollTop ?? 0;
      const first = Math.max(0, Math.floor(top / (CELL + GAP)) - OVERSCAN_ROWS);
      const last =
        Math.ceil((top + size.height) / (CELL + GAP)) + OVERSCAN_ROWS;
      // Only a change of row re-renders, and only the hidden buttons.
      setRows((current) =>
        current.first === first && current.last === last
          ? current
          : { first, last },
      );
    });
  };
  useEffect(() => {
    onScroll();
    return () => cancelAnimationFrame(frame.current);
    // The window of rows follows the size of the view and the number of columns.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.height, columns, icons]);

  /** The icon under a pointer, if it is on a tile and not in the gap between. */
  const indexAt = (clientX: number, clientY: number): number | null => {
    const canvas = canvasRef.current;
    const viewport = scrollRef.current;
    if (!canvas || !viewport) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top + viewport.scrollTop;
    const visualColumn = Math.floor(x / (cellWidth + GAP));
    const column =
      getComputedStyle(canvas).direction === "rtl"
        ? columns - 1 - visualColumn
        : visualColumn;
    const row = Math.floor(y / (CELL + GAP));
    if (x - visualColumn * (cellWidth + GAP) > cellWidth) return null;
    if (y - row * (CELL + GAP) > CELL) return null;
    const index = row * columns + column;
    return visualColumn < columns && column >= 0 && index < icons.length
      ? index
      : null;
  };

  // Keyboard focus moves the ring, and brings the tile into view.
  const focusIcon = (index: number) => {
    setFocused(index);
    const viewport = scrollRef.current;
    if (!viewport) return;
    const top = Math.floor(index / columns) * (CELL + GAP);
    if (top < viewport.scrollTop) viewport.scrollTop = top;
    else if (top + CELL > viewport.scrollTop + viewport.clientHeight) {
      viewport.scrollTop = top + CELL - viewport.clientHeight;
    }
  };

  const firstNearby = rows.first * columns;
  const nearby = icons
    .slice(firstNearby, (rows.last + 1) * columns)
    .map((icon, offset) => ({ icon, index: firstNearby + offset }));

  return (
    <ScrollArea
      className="h-[44dvh]"
      viewportRef={scrollRef}
      onScrollCapture={onScroll}
      data-testid="icon-grid"
    >
      <div className="relative" style={{ height: totalHeight }}>
        <canvas
          ref={canvasRef}
          data-testid="icon-grid-canvas"
          aria-hidden
          className="sticky top-0 block text-foreground"
          // The hand shows only over a tile, not over the gaps between them.
          style={{
            width,
            height: size.height,
            cursor: hovered === null ? "default" : "pointer",
          }}
          onPointerMove={(event) =>
            event.pointerType === "mouse" &&
            setHovered(indexAt(event.clientX, event.clientY))
          }
          onPointerLeave={() => setHovered(null)}
          onClick={(event) => {
            const index = indexAt(event.clientX, event.clientY);
            const icon = index === null ? undefined : icons[index];
            if (icon) onPick(icon.name);
          }}
        />
        <ul className="sr-only">
          {nearby.map(({ icon, index }) => (
            <li key={icon.name}>
              <button
                type="button"
                onClick={() => onPick(icon.name)}
                onFocus={() => focusIcon(index)}
                onBlur={() => setFocused(null)}
              >
                {icon.words}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </ScrollArea>
  );
}
