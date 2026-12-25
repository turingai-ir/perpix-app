import {
  useEffect,
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type RefObject,
} from "react";

import { clampZoom } from "../model/timeline-layout";
import { FIXED_PLAYHEAD, PAD } from "../model/timeline-style";
import type { TimelineLatest } from "./timeline-latest";

interface ZoomOptions {
  scroller: RefObject<HTMLDivElement | null>;
  latest: RefObject<TimelineLatest>;
  pixelsPerSecond: number;
  width: number;
  zoom: number;
}

/**
 * Zooming the timeline: by pinching, or by the wheel with Ctrl held (which is how a trackpad pinch arrives).
 * A zoom keeps the time under the pointer (or the middle of the view) where it is, by moving the scroll.
 * The returned handlers go on the scrolling element.
 */
export function useTimelineZoom({
  scroller,
  latest,
  pixelsPerSecond,
  width,
  zoom,
}: ZoomOptions) {
  const anchor = useRef<{ time: number; offset: number } | null>(null);
  const previous = useRef({ pixelsPerSecond, width, zoom });
  useLayoutEffect(() => {
    const element = scroller.current;
    const before = previous.current;
    previous.current = { pixelsPerSecond, width, zoom };
    // Around a playhead that stands in the middle the time itself keeps the place (see `usePlayheadNodes`).
    if (FIXED_PLAYHEAD) return;
    // Nothing to keep in place before the first measurement, or when nothing was scaled.
    if (
      !element ||
      before.width === 0 ||
      before.pixelsPerSecond === pixelsPerSecond
    )
      return;
    // A zoom keeps the time under the pointer (or the middle of the view) in place; a change of width alone
    // keeps the time at the left edge in place.
    const zoomed = before.zoom !== zoom;
    const offset = zoomed
      ? (anchor.current?.offset ?? element.clientWidth / 2)
      : 0;
    const time =
      zoomed && anchor.current
        ? anchor.current.time
        : (element.scrollLeft + offset - PAD) / before.pixelsPerSecond;
    anchor.current = null;
    element.scrollLeft = PAD + time * pixelsPerSecond - offset;
  }, [scroller, pixelsPerSecond, width, zoom]);

  /** Zooms to `next`, around the time under `clientX` if given. */
  const zoomTo = (next: number, clientX?: number) => {
    const element = scroller.current;
    if (element && clientX !== undefined) {
      const offset = clientX - element.getBoundingClientRect().left;
      anchor.current = {
        offset,
        time:
          (element.scrollLeft + offset - PAD) / latest.current.pixelsPerSecond,
      };
    }
    latest.current.onZoomChange(clampZoom(next));
  };

  // The wheel has to be listened to natively: React's listener cannot stop the page from zooming.
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      zoomTo(
        latest.current.zoom *
          Math.exp(Math.min(Math.max(-event.deltaY * 0.008, -0.5), 0.5)),
        event.clientX,
      );
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
    // `zoomTo` reads only refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width > 0]);

  const fingers = useRef(new Map<number, number>());
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const spread = () => {
    const [a, b] = [...fingers.current.values()];
    return a !== undefined && b !== undefined ? Math.abs(a - b) : 0;
  };
  const release = (event: PointerEvent) => {
    fingers.current.delete(event.pointerId);
    pinch.current = null;
  };

  return {
    onPointerDownCapture: (event: PointerEvent) => {
      // A first finger means none is down: one the page never heard lifted must not make a drag a pinch.
      if (event.isPrimary) fingers.current.clear();
      fingers.current.set(event.pointerId, event.clientX);
      if (fingers.current.size === 2) {
        pinch.current = { distance: spread(), zoom };
      }
    },
    onPointerMoveCapture: (event: PointerEvent) => {
      if (!fingers.current.has(event.pointerId)) return;
      fingers.current.set(event.pointerId, event.clientX);
      if (fingers.current.size !== 2 || !pinch.current) return;
      const middle =
        [...fingers.current.values()].reduce((a, b) => a + b, 0) / 2;
      zoomTo(pinch.current.zoom * (spread() / pinch.current.distance), middle);
    },
    onPointerUpCapture: release,
    onPointerCancelCapture: release,
  };
}
