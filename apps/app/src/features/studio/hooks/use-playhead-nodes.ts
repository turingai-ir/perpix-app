import { useLayoutEffect, type RefObject } from "react";
import type Konva from "konva";

import { PAD } from "../model/timeline-style";
import type { Playhead } from "./use-playhead";

interface PlayheadNodes {
  playhead: Playhead;
  pixelsPerSecond: number;
  contentWidth: number;
  scroller: RefObject<HTMLDivElement | null>;
  rulerHead: RefObject<Konva.Group | null>;
  tracksHead: RefObject<Konva.Line | null>;
}

/** The playhead is moved on the nodes, with no render. While playing, the view follows it to the edge. */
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
      rulerHead.current?.x(x);
      tracksHead.current?.x(x);
      rulerHead.current?.getLayer()?.batchDraw();
      tracksHead.current?.getLayer()?.batchDraw();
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
