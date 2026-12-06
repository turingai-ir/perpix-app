import { useLayoutEffect, useRef } from "react";

import type { Playhead } from "./use-playhead";
import type { DesignObject } from "../objects/registry";

/**
 * What the timeline's handlers need, kept in a ref where they can read it without being rebuilt: a row that is
 * handed a new function every render has to render every time.
 */
export interface TimelineLatest {
  objects: readonly DesignObject[];
  duration: number;
  pixelsPerSecond: number;
  zoom: number;
  onSelect: (id: string) => void;
  onChange: (object: DesignObject) => void;
  onMoveToLayer: (id: string, layer: number, placed?: DesignObject) => void;
  onResize: (object: DesignObject, ripple: boolean) => void;
  onZoomChange: (zoom: number) => void;
  playhead: Playhead;
}

/** A ref to the latest of what the timeline's handlers need, brought up to date after every render. */
export function useTimelineLatest(value: TimelineLatest) {
  const latest = useRef(value);
  useLayoutEffect(() => {
    latest.current = value;
  });
  return latest;
}
