import {
  ArrowCounterClockwiseIcon,
  CopyIcon,
  ScissorsIcon,
} from "@phosphor-icons/react";

import { ToolbarButton, ToolbarSeparator } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import type { ClipActions } from "../hooks/use-clip-actions";
import { usePlayheadTenths, type Playhead } from "../hooks/use-playhead";
import { canSplitAt } from "../model/clip-edits";

interface ClipToolsProps {
  actions: ClipActions;
  playhead: Playhead;
}

/**
 * Cut and copy of the selected clip, in the dock as icons (on a phone only; a wider screen has them in
 * the timeline's bar): on a phone the timeline's own bar has no room
 * for them, and the tools of what is selected belong together at the bottom, where the thumb is.
 */
export function ClipTools({ actions, playhead }: ClipToolsProps) {
  const { t } = useAppTranslate();
  const time = usePlayheadTenths(playhead) / 10;
  const { selected } = actions;
  if (!selected) return null;

  return (
    <>
      <ToolbarSeparator className="sm:hidden" />
      <ToolbarButton
        className="sm:hidden"
        aria-label={t("features.studioV2.timeline.splitShort")}
        disabled={!canSplitAt(selected, time)}
        onClick={actions.split}
      >
        <ScissorsIcon aria-hidden />
      </ToolbarButton>
      <ToolbarButton
        className="sm:hidden"
        aria-label={t("features.studioV2.timeline.duplicateShort")}
        onClick={actions.duplicate}
      >
        <CopyIcon aria-hidden />
      </ToolbarButton>
      {actions.restore ? (
        <ToolbarButton
          className="sm:hidden"
          aria-label={t("features.studioV2.timeline.restore")}
          onClick={actions.restore}
        >
          <ArrowCounterClockwiseIcon aria-hidden />
        </ToolbarButton>
      ) : null}
    </>
  );
}
