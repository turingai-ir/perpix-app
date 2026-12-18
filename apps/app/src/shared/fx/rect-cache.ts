export interface CachedElementMetrics {
  rect: DOMRect;
  radius: number;
}

/**
 * Caches DOM element bounding rects and corner radii between scroll/resize events
 * so 60fps PixiJS scenes never trigger forced synchronous layout each frame.
 */
export function createRectCache() {
  const cache = new Map<HTMLElement, CachedElementMetrics>();
  let dirty = true;

  const markDirty = () => {
    dirty = true;
  };

  window.addEventListener("scroll", markDirty, { capture: true, passive: true });
  window.addEventListener("resize", markDirty, { passive: true });

  const resizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(markDirty)
      : null;

  const observed = new Set<HTMLElement>();

  const ensureValid = () => {
    if (dirty) {
      cache.clear();
      dirty = false;
    }
  };

  const get = (
    el: HTMLElement,
    includeRadius = false,
  ): CachedElementMetrics => {
    ensureValid();
    if (!observed.has(el) && resizeObserver) {
      observed.add(el);
      resizeObserver.observe(el);
    }
    const existing = cache.get(el);
    if (existing) {
      if (includeRadius && existing.radius < 0) {
        existing.radius =
          parseFloat(getComputedStyle(el).borderTopLeftRadius) || 20;
      }
      return existing;
    }
    const entry: CachedElementMetrics = {
      rect: el.getBoundingClientRect(),
      radius: includeRadius
        ? parseFloat(getComputedStyle(el).borderTopLeftRadius) || 20
        : -1,
    };
    cache.set(el, entry);
    return entry;
  };

  const destroy = () => {
    window.removeEventListener("scroll", markDirty, { capture: true });
    window.removeEventListener("resize", markDirty);
    resizeObserver?.disconnect();
    observed.clear();
    cache.clear();
  };

  return { get, invalidate: markDirty, destroy };
}
