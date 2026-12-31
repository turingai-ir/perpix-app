import {
  ArrowLeftToLineIcon,
  ArrowRightToLineIcon,
  CopyIcon,
  ScissorsIcon,
  TrashIcon,
} from "@animateicons/react/lucide";
import { toast } from "@perpix/ui/components/toast";
import { Toolbar } from "@perpix/ui/components/toolbar";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import type { ClipActions } from "../hooks/use-clip-actions";
import type { Playhead } from "../hooks/use-playhead";
import { useTimelineReach } from "../hooks/use-timeline-reach";
import { TIMELINE_TOOLS } from "../model/timeline-layout";
import { DockAction } from "./dock-action";

/** Smaller icons than the dock under them: these act on a clip, the dock on the whole video. */
const TOOL_CLASS =
  "[&_svg:not([class*='size-'])]:size-4 pointer-coarse:[&_svg:not([class*='size-'])]:size-4";

interface TimelineToolsProps {
  playhead: Playhead;
  actions: ClipActions;
}

/** The timeline's tools, always in reach: cut at the playhead, drop what is before or after it, copy, delete. */
export function TimelineTools({ playhead, actions }: TimelineToolsProps) {
  const { t } = useAppTranslate();
  const reach = useTimelineReach(playhead, actions);
  const key = (name: string) => t(`features.studio.timeline.${name}`);
  const hint = (name: string) => t(`features.studio.dock.hints.${name}`);

  const canCut = reach === "cut";
  const hasClip = reach !== "none";
  const cutBlockedHint = hint(
    reach === "none" ? "noClip" : "needPlayheadInside",
  );

  const runCutAction = (fn: () => void) => () => {
    if (!canCut) {
      toast.info(cutBlockedHint);
      return;
    }
    fn();
  };

  const runClipAction = (fn: () => void) => () => {
    if (!hasClip) {
      toast.info(hint("noClip"));
      return;
    }
    fn();
  };

  return (
    <Toolbar
      variant="plain"
      // The timeline runs from left to right in every language, and "before" is on its left.
      dir="ltr"
      aria-label={key("tools")}
      className="flex w-full justify-center [&>div]:flex-1 [&>div]:justify-center"
      style={{ height: TIMELINE_TOOLS }}
    >
      <DockAction
        className={cn(TOOL_CLASS, !canCut && "opacity-55")}
        icon={<ArrowLeftToLineIcon aria-hidden />}
        label={key("trimBefore")}
        tooltip={canCut ? hint("trimBefore") : cutBlockedHint}
        aria-disabled={!canCut}
        onClick={runCutAction(actions.trimBefore)}
      />
      <DockAction
        className={cn(TOOL_CLASS, !canCut && "opacity-55")}
        icon={<ScissorsIcon aria-hidden />}
        label={key("splitShort")}
        tooltip={canCut ? hint("split") : cutBlockedHint}
        aria-disabled={!canCut}
        onClick={runCutAction(actions.split)}
      />
      <DockAction
        className={cn(TOOL_CLASS, !canCut && "opacity-55")}
        icon={<ArrowRightToLineIcon aria-hidden />}
        label={key("trimAfter")}
        tooltip={canCut ? hint("trimAfter") : cutBlockedHint}
        aria-disabled={!canCut}
        onClick={runCutAction(actions.trimAfter)}
      />
      <DockAction
        className={cn(TOOL_CLASS, !hasClip && "opacity-55")}
        icon={<CopyIcon aria-hidden />}
        label={key("duplicateShort")}
        tooltip={hasClip ? hint("duplicate") : hint("noClip")}
        aria-disabled={!hasClip}
        onClick={runClipAction(actions.duplicate)}
      />
      <DockAction
        className={cn(TOOL_CLASS, !hasClip && "opacity-55")}
        icon={<TrashIcon aria-hidden />}
        label={key("delete")}
        tooltip={hasClip ? hint("delete") : hint("noClip")}
        aria-disabled={!hasClip}
        onClick={runClipAction(actions.remove)}
      />
    </Toolbar>
  );
}
