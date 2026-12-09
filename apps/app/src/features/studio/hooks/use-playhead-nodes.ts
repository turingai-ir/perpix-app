import { useLayoutEffect, type RefObject } from "react";

import { PAD } from "../model/timeline-style";
import type { Playhead } from "./use-playhead";

interface PlayheadNodes {
  playhead: Playhead;
  pixelsPerSecond: number;
  contentWidth: number;
  scroller: RefObject<HTMLDivElement | null>;
  rulerHead: RefObject<HTMLDivElement | null>;
  tracksHead: RefObject<HTMLDivElement | null>;
}

/** The playhead is moved on the DOM nodes directly, with no React render. While playing, the view follows it. */
export function usePlayheadNodes({
  playhead,
  pixelsPerSecond,
  contentWidth,
  scroller,
  rulerHead,
  tracksHead,
}: PlayheadNodes) {
  useLayoutEffect(() => {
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
    place(playhead.time);
    return playhead.subscribe(place);
  }, [
    playhead,
    pixelsPerSecond,
    contentWidth,
    scroller,
    rulerHead,
    tracksHead,
  ]);
}
