import { useLayoutEffect, type RefObject } from "react";

import { FIXED_PLAYHEAD, PAD } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";
import type { Playhead } from "./use-playhead";

interface PlayheadNodes {
  playhead: Playhead;
  pixelsPerSecond: number;
  contentWidth: number;
  /** The width of the view: 0 until it is measured. */
  width: number;
  objects: readonly DesignObject[];
  scroller: RefObject<HTMLDivElement | null>;
  rulerHead: RefObject<HTMLDivElement | null>;
  tracksHead: RefObject<HTMLDivElement | null>;
  carryingRef: RefObject<boolean>;
}

/** Closer than this, in pixels, the timeline already stands at the time: a scroll is kept to whole device pixels. */
const SETTLED = 1;

/**
 * Time and timeline kept together without a React render. A playhead that moves is placed on its DOM nodes, and
 * while playing the view follows it. A fixed one is the middle of the view: the time scrolls the timeline, and
 * however the timeline is scrolled (pulled, flung, by a wheel) sets the time.
 */
export function usePlayheadNodes({
  playhead,
  pixelsPerSecond,
  contentWidth,
  width,
  objects,
  scroller,
  rulerHead,
  tracksHead,
  carryingRef,
}: PlayheadNodes) {
  useLayoutEffect(() => {
    const scrollTo = (time: number) => {
      const view = scroller.current;
      if (!view || carryingRef.current) return;
      const left = time * pixelsPerSecond;
      if (Math.abs(view.scrollLeft - left) > SETTLED / 2) {
        view.scrollLeft = left;
      }
    };
    const place = (time: number) => {
      const x = PAD + time * pixelsPerSecond;
      const view = scroller.current;
      if (view && playhead.playing) {
        if (
          x > view.scrollLeft + view.clientWidth - 24 ||
          x < view.scrollLeft
        ) {
          view.scrollTo({ left: Math.max(0, x - 24), behavior: "instant" });
        }
      }
      if (rulerHead.current) {
        rulerHead.current.style.transform = `translate3d(${x}px, 0, 0)`;
      }
      if (tracksHead.current) {
        tracksHead.current.style.transform = `translate3d(${x}px, 0, 0)`;
      }
    };
    const follow = FIXED_PLAYHEAD ? scrollTo : place;
    follow(playhead.time);
    return playhead.subscribe(follow);
    // After an edit (new objects) the timeline comes back from wherever a drag had scrolled it.
  }, [
    playhead,
    pixelsPerSecond,
    contentWidth,
    width,
    objects,
    scroller,
    rulerHead,
    tracksHead,
    carryingRef,
  ]);

  // Before the paint, like the placing above: a scroll read with the zoom of before would set a wrong time.
  useLayoutEffect(() => {
    const view = scroller.current;
    if (!FIXED_PLAYHEAD || !view) return;
    const onScroll = () => {
      if (carryingRef.current) return;
      const shown = Math.min(playhead.time, playhead.duration);
      if (Math.abs(view.scrollLeft - shown * pixelsPerSecond) <= SETTLED)
        return;
      if (playhead.playing) playhead.pause();
      playhead.seek(view.scrollLeft / pixelsPerSecond);
    };
    view.addEventListener("scroll", onScroll, { passive: true });
    return () => view.removeEventListener("scroll", onScroll);
  }, [playhead, pixelsPerSecond, width, scroller, carryingRef]);
}
