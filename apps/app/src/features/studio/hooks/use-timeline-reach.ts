import { useSyncExternalStore } from "react";

import type { ClipActions } from "./use-clip-actions";
import type { Playhead } from "./use-playhead";
import { canSplitAt } from "../model/clip-edits";

export type TimelineReach = "none" | "whole" | "cut";

/** What can be done to the clip at the playhead: "none" without a clip, "cut" where it can be cut in two. */
export const useTimelineReach = (
  playhead: Playhead,
  actions: ClipActions,
): TimelineReach =>
  useSyncExternalStore(
    (listener) => playhead.subscribe(listener),
    () => {
      const target = actions.target();
      if (!target) return "none";
      return canSplitAt(target, playhead.time) ? "cut" : "whole";
    },
  );
