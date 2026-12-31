import { ScrollArea } from "@perpix/ui/components/scroll-area";
import type { IconCatalog } from "./icon-catalog";
import { useIconGridView } from "./use-icon-grid-view";

interface GridIcon {
  name: string;
  /** What the icon is called to a person: the search words, also its accessible name. */
  words: string;
}

interface IconCanvasGridProps {
  icons: readonly GridIcon[];
  catalog: IconCatalog;
  onPick: (name: string) => void;
}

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
  const {
    scrollRef,
    canvasRef,
    width,
    height,
    columns,
    totalHeight,
    rows,
    hovered,
    setHovered,
    setFocused,
    onScroll,
    indexAt,
    focusIcon,
  } = useIconGridView({ icons, catalog });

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
            height,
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
