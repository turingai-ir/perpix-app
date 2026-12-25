import {
  ArrowLeftToLineIcon,
  ArrowRightToLineIcon,
  CopyIcon,
  ScissorsIcon,
  TrashIcon,
} from "@animateicons/react/lucide";
import { useSyncExternalStore } from "react";

import { Toolbar } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import type { ClipActions } from "../hooks/use-clip-actions";
import type { Playhead } from "../hooks/use-playhead";
import { canSplitAt } from "../model/clip-edits";
import { TIMELINE_TOOLS } from "../model/timeline-layout";
import { DockAction } from "./dock-action";

interface TimelineToolsProps {
  playhead: Playhead;
  actions: ClipActions;
}

/** What can be done to the clip at the playhead: "none" without a clip, "cut" where it can be cut in two. */
const useReach = (playhead: Playhead, actions: ClipActions) =>
  useSyncExternalStore(
    (listener) => playhead.subscribe(listener),
    () => {
      const target = actions.target();
      if (!target) return "none";
      return canSplitAt(target, playhead.time) ? "cut" : "whole";
    },
  );

/** The timeline's tools, always in reach: cut at the playhead, drop what is before or after it, copy, delete. */
export function TimelineTools({ playhead, actions }: TimelineToolsProps) {
  const { t } = useAppTranslate();
  const reach = useReach(playhead, actions);
  const key = (name: string) => t(`features.studio.timeline.${name}`);

  return (
    <Toolbar
      variant="plain"
      // The timeline runs from left to right in every language, and "before" is on its left.
      dir="ltr"
      aria-label={key("tools")}
      className="flex justify-center"
      style={{ height: TIMELINE_TOOLS }}
    >
      <DockAction
        icon={<ArrowLeftToLineIcon aria-hidden />}
        label={key("trimBefore")}
        disabled={reach !== "cut"}
        onClick={actions.trimBefore}
      />
      <DockAction
        icon={<ScissorsIcon aria-hidden />}
        label={key("splitShort")}
        disabled={reach !== "cut"}
        onClick={actions.split}
      />
      <DockAction
        icon={<ArrowRightToLineIcon aria-hidden />}
        label={key("trimAfter")}
        disabled={reach !== "cut"}
        onClick={actions.trimAfter}
      />
      <DockAction
        icon={<CopyIcon aria-hidden />}
        label={key("duplicateShort")}
        disabled={reach === "none"}
        onClick={actions.duplicate}
      />
      <DockAction
        icon={<TrashIcon aria-hidden />}
        label={key("delete")}
        disabled={reach === "none"}
        onClick={actions.remove}
      />
    </Toolbar>
  );
}
