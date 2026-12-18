import { type RefObject, useEffect, useState } from "react";

/** Throttled frame interval (~30fps) so visible gallery cards animate smoothly without heating phones. */
const MIN_FRAME_MS = 33;

type TickListener = (deltaMs: number) => void;

const listeners = new Set<TickListener>();
let rafId = 0;
let lastNow = 0;
let lastEmit = 0;

const stopClock = () => {
  if (rafId !== 0) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
};

const tickClock = (now: number) => {
  if (listeners.size === 0) {
    rafId = 0;
    return;
  }
  const sinceEmit = now - lastEmit;
  if (!document.hidden && sinceEmit >= MIN_FRAME_MS) {
    const delta = Math.min(200, Math.max(0, now - lastNow));
    lastNow = now;
    lastEmit = now;
    for (const listener of listeners) listener(delta);
  }
  rafId = requestAnimationFrame(tickClock);
};

const subscribeClock = (listener: TickListener): (() => void) => {
  listeners.add(listener);
  if (rafId === 0) {
    lastNow = performance.now();
    lastEmit = lastNow;
    rafId = requestAnimationFrame(tickClock);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stopClock();
  };
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isLiteFx = () =>
  typeof document !== "undefined" &&
  document.documentElement.dataset.fx === "lite";

/** Next loop timestamp starting from `staticTimeMs` after `elapsedMs` milliseconds. */
export const previewTimeAt = (
  startTimeMs: number,
  elapsedMs: number,
  durationMs: number,
): number => {
  if (durationMs <= 0) return startTimeMs;
  const next = (startTimeMs + elapsedMs) % durationMs;
  return next < 0 ? next + durationMs : next;
};

/**
 * Advances a preview card's playback time on a shared ~30fps clock while visible
 * (or hovered in lite mode), resting on `staticTimeMs` when off-screen or when
 * reduced motion is preferred.
 */
export function usePreviewTime(
  targetRef: RefObject<HTMLElement | null>,
  staticTimeMs: number,
  durationMs: number,
  hovered: boolean,
): number {
  const [inView, setInView] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    const node = targetRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [targetRef]);

  const shouldPlay =
    durationMs > 0 &&
    !prefersReducedMotion() &&
    (hovered || (inView && !isLiteFx()));

  useEffect(() => {
    if (!shouldPlay) return;
    let elapsed = 0;
    return subscribeClock((deltaMs) => {
      elapsed += deltaMs;
      setElapsedMs(elapsed);
    });
  }, [shouldPlay]);

  return shouldPlay
    ? previewTimeAt(staticTimeMs, elapsedMs, durationMs)
    : staticTimeMs;
}
