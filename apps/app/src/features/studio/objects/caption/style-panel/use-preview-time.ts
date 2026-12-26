import { type RefObject, useEffect, useRef, useState } from "react";

/** Throttled frame interval (~30fps) so visible gallery cards animate smoothly without heating phones. */
const MIN_FRAME_MS = 33;

type TickListener = (deltaMs: number) => void;

const listeners = new Set<TickListener>();
let rafId = 0;
let lastNow = 0;
let lastEmit = 0;
let listeningVisibility = false;

const stopClock = () => {
  if (rafId !== 0) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
};

const startClock = () => {
  if (rafId !== 0 || listeners.size === 0 || document.hidden) return;
  lastNow = performance.now();
  lastEmit = lastNow;
  rafId = requestAnimationFrame(tickClock);
};

const onVisibilityChange = () => {
  if (document.hidden) stopClock();
  else startClock();
};

const tickClock = (now: number) => {
  if (listeners.size === 0 || document.hidden) {
    rafId = 0;
    return;
  }
  const sinceEmit = now - lastEmit;
  if (sinceEmit >= MIN_FRAME_MS) {
    const delta = Math.min(200, Math.max(0, now - lastNow));
    lastNow = now;
    lastEmit = now;
    for (const listener of listeners) listener(delta);
  }
  rafId = requestAnimationFrame(tickClock);
};

const subscribeClock = (listener: TickListener): (() => void) => {
  listeners.add(listener);
  if (!listeningVisibility && typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibilityChange);
    listeningVisibility = true;
  }
  startClock();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stopClock();
      if (listeningVisibility && typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibilityChange);
        listeningVisibility = false;
      }
    }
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
 * Drives a preview card's playback time directly via `onTick` on a shared ~30fps
 * clock (no per-frame React state updates) while visible or hovered in lite mode,
 * resting on `staticTimeMs` when off-screen, hidden, or when reduced motion is preferred.
 */
export function usePreviewClock(
  targetRef: RefObject<HTMLElement | null>,
  staticTimeMs: number,
  durationMs: number,
  hovered: boolean,
  onTick: (timeMs: number) => void,
): void {
  const [inView, setInView] = useState(false);
  const tickRef = useRef(onTick);
  useEffect(() => {
    tickRef.current = onTick;
  });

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
    if (!shouldPlay) {
      tickRef.current(staticTimeMs);
      return;
    }
    let elapsed = 0;
    return subscribeClock((deltaMs) => {
      elapsed += deltaMs;
      tickRef.current(previewTimeAt(staticTimeMs, elapsed, durationMs));
    });
  }, [shouldPlay, staticTimeMs, durationMs]);
}
