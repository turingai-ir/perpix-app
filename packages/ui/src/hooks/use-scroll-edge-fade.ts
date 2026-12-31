import { useEffect, useMemo, useState, type CSSProperties } from "react";

/* How far the fade reaches into the content: 8 size-grid units. */
const FADE = "2rem";

type Edges = { toStart: boolean; toEnd: boolean; rtl: boolean };

/**
 * Fades the edge of a horizontally scrolling element where more content is hidden, so it is clear that it
 * scrolls. Works in both directions: "start" and "end" are logical, and the fade is drawn on the matching
 * physical side. Attach `ref` and `style` to the scrolling element.
 */
function useScrollEdgeFade<T extends HTMLElement>(): {
  ref: (node: T | null) => void;
  style: CSSProperties | undefined;
  scrollable: boolean;
} {
  const [node, setNode] = useState<T | null>(null);
  const [scrollable, setScrollable] = useState(false);
  const [edges, setEdges] = useState<Edges>({
    toStart: false,
    toEnd: false,
    rtl: false,
  });

  useEffect(() => {
    if (!node) return;
    const update = () => {
      const max = node.scrollWidth - node.clientWidth;
      // scrollLeft is 0 at the logical start and runs negative in RTL; its size is the distance scrolled.
      const scrolled = Math.abs(node.scrollLeft);
      setScrollable(max > 1);
      setEdges({
        // A pinned column already marks its edge, and a fade there would dissolve the column itself.
        toStart: scrolled > 1 && !node.querySelector("[data-sticky=start]"),
        toEnd: scrolled < max - 1 && !node.querySelector("[data-sticky=end]"),
        rtl: getComputedStyle(node).direction === "rtl",
      });
    };
    update();
    node.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(node);
    for (const child of Array.from(node.children)) observer.observe(child);
    return () => {
      node.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [node]);

  const style = useMemo<CSSProperties | undefined>(() => {
    const fadeLeft = edges.rtl ? edges.toEnd : edges.toStart;
    const fadeRight = edges.rtl ? edges.toStart : edges.toEnd;
    let maskImage: string | undefined;
    if (fadeLeft && fadeRight) {
      maskImage = `linear-gradient(to right, transparent 0, black ${FADE}, black calc(100% - ${FADE}), transparent 100%)`;
    } else if (fadeLeft) {
      maskImage = `linear-gradient(to right, transparent 0, black ${FADE})`;
    } else if (fadeRight) {
      maskImage = `linear-gradient(to left, transparent 0, black ${FADE})`;
    }
    return maskImage ? { maskImage, WebkitMaskImage: maskImage } : undefined;
  }, [edges]);

  return { ref: setNode, style, scrollable };
}

export { useScrollEdgeFade };
