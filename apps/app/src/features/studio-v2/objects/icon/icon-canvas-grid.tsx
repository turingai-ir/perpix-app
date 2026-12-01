import { useEffect, useRef, useState, type RefObject } from "react";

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

/** The size of an element, kept up to date as it is resized. */
function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

/**
 * The icons as one canvas: a rounded tile and the icon's outline for each, painted with the browser's own
 * `Path2D`. A grid of buttons with an inline SVG each is dozens of DOM nodes to build, style and lay out every
 * time the search changes; this is a single element and a few dozen fills.
 *
 * A canvas has no controls of its own, so a visually hidden button per icon carries the keyboard and screen
 * reader use, and the canvas draws the focus ring for whichever has focus.
 */
export function IconCanvasGrid({
  icons,
  catalog,
  onPick,
}: IconCanvasGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = useWidth(boxRef);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);

  const columns = Math.max(1, Math.floor((width + GAP) / (CELL + GAP)));
  const cellWidth =
    columns > 0 ? (width - GAP * (columns - 1)) / columns : CELL;
  const rows = Math.ceil(icons.length / columns);
  const height = Math.max(0, rows * (CELL + GAP) - GAP);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || width === 0) return;
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    // The tiles take the text colour, so they follow the theme.
    const style = getComputedStyle(canvas);
    const color = style.color;
    const ring = style.getPropertyValue("--ring").trim() || "#8b5cf6";
    const scale = ICON_SIZE / VIEWBOX;
    // The grid fills from the side the language starts on.
    const rtl = style.direction === "rtl";

    icons.forEach(({ name }, index) => {
      const column = index % columns;
      const x = (rtl ? columns - 1 - column : column) * (cellWidth + GAP);
      const y = Math.floor(index / columns) * (CELL + GAP);

      context.fillStyle = color;
      context.globalAlpha = index === hovered ? 0.14 : 0.06;
      context.beginPath();
      context.roundRect(x, y, cellWidth, CELL, RADIUS);
      context.fill();

      const path = iconPath2D(catalog, name);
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
    });
    context.globalAlpha = 1;
  }, [icons, catalog, width, height, columns, cellWidth, hovered, focused]);

  /** The icon under a pointer, if it is on a tile and not in the gap between. */
  const indexAt = (clientX: number, clientY: number): number | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const visualColumn = Math.floor(x / (cellWidth + GAP));
    const column =
      getComputedStyle(canvas).direction === "rtl"
        ? columns - 1 - visualColumn
        : visualColumn;
    const row = Math.floor(y / (CELL + GAP));
    if (x - visualColumn * (cellWidth + GAP) > cellWidth) return null;
    if (y - row * (CELL + GAP) > CELL) return null;
    const index = row * columns + column;
    return visualColumn < columns && index < icons.length ? index : null;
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

  return (
    <ScrollArea className="h-[44dvh]" viewportRef={scrollRef}>
      <div ref={boxRef} className="relative w-full pe-3">
        <canvas
          ref={canvasRef}
          data-testid="icon-grid-canvas"
          aria-hidden
          className="block cursor-pointer text-foreground"
          style={{ width, height }}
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
          {icons.map(({ name, words }, index) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => onPick(name)}
                onFocus={() => focusIcon(index)}
                onBlur={() => setFocused(null)}
              >
                {words}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </ScrollArea>
  );
}
