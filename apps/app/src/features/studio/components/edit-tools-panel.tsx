import {
  ClockIcon,
  CopyIcon,
  FilmIcon,
  LayersIcon,
  MoveIcon,
  RotateCcwIcon,
  ScissorsIcon,
  SparklesIcon,
  TrashIcon,
  Volume2Icon,
  VolumeXIcon,
} from "@animateicons/react/lucide";

import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import type { ClipActions } from "../hooks/use-clip-actions";
import { canSplitAt } from "../model/clip-edits";
import type { DesignObject } from "../objects/registry";
import { ResponsivePanel } from "./responsive-panel";
import { ToolRow, ToolTile } from "./tool-tile";

interface EditToolsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What the tools act on: the selected object, or the video on screen. */
  target: DesignObject | null;
  playheadTime: number;
  moving: boolean;
  onToggleMove: () => void;
  onToggleMute: () => void;
  clipActions: ClipActions;
  timelineOpen: boolean;
  onToggleTimeline: () => void;
  onOpenTiming: () => void;
  onOpenAnimation: () => void;
  onDelete: () => void;
}

/** Everything that can be done to one object: the common tools as tiles, the exact ones as rows under them. */
export function EditToolsPanel({
  open,
  onOpenChange,
  target,
  playheadTime,
  moving,
  onToggleMove,
  onToggleMute,
  clipActions,
  timelineOpen,
  onToggleTimeline,
  onOpenTiming,
  onOpenAnimation,
  onDelete,
}: EditToolsPanelProps) {
  const { t } = useAppTranslate();
  const { md } = useViewportBreakpoint();
  const closeThen = (run: () => void) => () => {
    onOpenChange(false);
    run();
  };
  const video = target?.kind === "video" ? target : null;
  const muted = video?.volume === 0;

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={t(`features.studio.edit.titles.${target?.kind ?? "video"}`)}
      closeLabel={t("features.studio.close")}
    >
      <div className="flex flex-col gap-block">
        {target ? (
          <div className="grid grid-cols-3 gap-2">
            <ToolTile
              icon={<ScissorsIcon aria-hidden />}
              // The key is worth naming only where there is a keyboard.
              label={t(
                `features.studio.timeline.${md ? "split" : "splitShort"}`,
              )}
              disabled={!canSplitAt(target, playheadTime)}
              onClick={closeThen(clipActions.split)}
            />
            <ToolTile
              icon={<CopyIcon aria-hidden />}
              label={t("features.studio.timeline.duplicateShort")}
              onClick={closeThen(clipActions.duplicate)}
            />
            <ToolTile
              icon={<SparklesIcon aria-hidden />}
              label={t("features.studio.animation.title")}
              onClick={closeThen(onOpenAnimation)}
            />
            {video?.hasAudio ? (
              <ToolTile
                icon={
                  muted ? (
                    <VolumeXIcon aria-hidden />
                  ) : (
                    <Volume2Icon aria-hidden />
                  )
                }
                label={t(`features.studio.video.${muted ? "soundOn" : "mute"}`)}
                active={muted}
                onClick={closeThen(onToggleMute)}
              />
            ) : null}
            {video ? (
              <ToolTile
                icon={<MoveIcon aria-hidden />}
                label={t("features.studio.video.moveShort")}
                active={moving}
                onClick={closeThen(onToggleMove)}
              />
            ) : null}
            {video && clipActions.restore ? (
              <ToolTile
                icon={<RotateCcwIcon aria-hidden />}
                label={t("features.studio.timeline.restoreShort")}
                onClick={closeThen(clipActions.restore)}
              />
            ) : null}
          </div>
        ) : null}
        <div className="flex flex-col">
          {target ? (
            <ToolRow
              icon={<ClockIcon aria-hidden />}
              label={t("features.studio.edit.timing")}
              onClick={closeThen(onOpenTiming)}
            />
          ) : null}
          <ToolRow
            icon={<FilmIcon aria-hidden />}
            label={t(
              `features.studio.${timelineOpen ? "timeline.close" : "edit.openTimeline"}`,
            )}
            active={timelineOpen}
            onClick={closeThen(onToggleTimeline)}
          />
          {target && clipActions.canRaise ? (
            <ToolRow
              icon={<LayersIcon aria-hidden />}
              label={t("features.studio.timeline.raise")}
              onClick={closeThen(clipActions.raise)}
            />
          ) : null}
          {target && clipActions.canLower ? (
            <ToolRow
              icon={<LayersIcon aria-hidden />}
              label={t("features.studio.timeline.lower")}
              onClick={closeThen(clipActions.lower)}
            />
          ) : null}
          {target ? (
            <ToolRow
              destructive
              icon={<TrashIcon aria-hidden />}
              label={t("features.studio.editor.delete")}
              onClick={closeThen(onDelete)}
            />
          ) : null}
        </div>
      </div>
    </ResponsivePanel>
  );
}
