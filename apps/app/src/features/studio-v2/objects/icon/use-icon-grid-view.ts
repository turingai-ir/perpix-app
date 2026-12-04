import { useEffect, useRef, useState } from "react";

import type { IconCatalog } from "./icon-catalog";
import {
  CELL,
  GAP,
  MAX_PIXEL_RATIO,
  gridLayout,
  iconIndexAt,
  paintIconGrid,
} from "./icon-grid-paint";

/** Room kept at the inline end for the scrollbar. */
const SCROLLBAR_ROOM = 12;
/** Rows kept ready beyond the edge of the view, for the hidden buttons. */
const OVERSCAN_ROWS = 2;

interface Input {
  icons: readonly { name: string }[];
  catalog: IconCatalog;
}

/**
 * The icon grid's view: its size, the rows near it, and the canvas painted on every scroll frame without a React
 * render. Hover and focus are kept here too, since they change what is painted.
 */
export function useIconGridView({ icons, catalog }: Input) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const [rows, setRows] = useState({ first: 0, last: 0 });
  const frame = useRef(0);

  const layout = gridLayout(
    Math.max(0, size.width - SCROLLBAR_ROOM),
    icons.length,
  );
  const { width, columns, rowCount } = layout;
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
    paintIconGrid({
      context,
      layout,
      height: size.height,
      scrollTop: viewport.scrollTop,
      icons,
      catalog,
      hovered,
      focused,
      style: getComputedStyle(canvas),
    });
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
    return iconIndexAt(
      layout,
      clientX - rect.left,
      clientY - rect.top + viewport.scrollTop,
      getComputedStyle(canvas).direction === "rtl",
      icons.length,
    );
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

  return {
    scrollRef,
    canvasRef,
    width,
    height: size.height,
    columns,
    totalHeight,
    rows,
    hovered,
    setHovered,
    setFocused,
    onScroll,
    indexAt,
    focusIcon,
  };
}
