import { useState, type PointerEvent, type RefObject } from "react";

import type { ReadoutHandle } from "../components/gesture-readout";
import { MAX_DURATION, MIN_DURATION, roundTime } from "../model/timeline";
import { followPointer } from "./follow-pointer";
import type { TimelineLatest } from "./timeline-latest";

interface Input {
  duration: number;
  rulerRef: RefObject<HTMLDivElement | null>;
  /** Set while something is dragged on the timeline: its scroll then does not move the time. */
  carryingRef: RefObject<boolean>;
  readout: RefObject<ReadoutHandle | null>;
  /** The design made this many seconds long. */
  onDurationChange: (duration: number) => void;
}

/**
 * Pulled out or in, the end of the design changes the length of the whole timeline. The length being dragged is
 * kept here, so the rest of the editor is not rendered by it.
 */
export function useDurationPull({
  duration,
  rulerRef,
  readout,
  carryingRef,
  onDurationChange,
}: Input) {
  const [draftDuration, setDraftDuration] = useState<number | null>(null);

  const pullDuration = (
    event: PointerEvent<Element>,
    latest: RefObject<TimelineLatest>,
  ) => {
    event.stopPropagation();
    let pulled = duration;
    carryingRef.current = true;
    followPointer(
      latest,
      rulerRef.current,
      (time) => {
        pulled = Math.min(
          Math.max(roundTime(time), MIN_DURATION),
          MAX_DURATION,
        );
        setDraftDuration(pulled);
        readout.current?.show({ length: pulled });
      },
      () => {
        carryingRef.current = false;
        setDraftDuration(null);
        readout.current?.show(null);
        if (pulled !== duration) onDurationChange(pulled);
      },
    );
  };

  return { draftDuration, pullDuration };
}
