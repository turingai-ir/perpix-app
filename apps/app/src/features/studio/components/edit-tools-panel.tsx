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

import { ActionTile } from "@perpix/ui/components/action-tile";
import { List, ListButton, ListSwitch } from "@perpix/ui/components/list";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import type { ClipActions } from "../hooks/use-clip-actions";
import { canSplitAt } from "../model/clip-edits";
import type { DesignObject } from "../objects/registry";
import { ResponsivePanel } from "./responsive-panel";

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

const OWN_TITLES: Partial<Record<DesignObject["kind"], string>> = {
  card: "features.studio.card.editTitle",
  image: "features.studio.brand.editLogo",
};

const titleKeyOf = (target: DesignObject | null) => {
  const kind = target?.kind ?? "video";
  return OWN_TITLES[kind] ?? `features.studio.edit.titles.${kind}`;
};

/** Everything that can be done to one object: actions as tiles, settings as rows, deleting apart. */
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
      title={t(titleKeyOf(target))}
      closeLabel={t("features.studio.close")}
    >
      <div className="flex flex-col gap-block">
        {target ? (
          // As many columns as there are tiles, so no row is left half empty.
          <div
            className={cn("grid gap-2", video ? "grid-cols-4" : "grid-cols-3")}
          >
            <ActionTile
              icon={<ScissorsIcon aria-hidden />}
              disabled={!canSplitAt(target, playheadTime)}
              onClick={closeThen(clipActions.split)}
            >
              {/* The key is worth naming only where there is a keyboard. */}
              {t(`features.studio.timeline.${md ? "split" : "splitShort"}`)}
            </ActionTile>
            <ActionTile
              icon={<CopyIcon aria-hidden />}
              onClick={closeThen(clipActions.duplicate)}
            >
              {t("features.studio.timeline.duplicateShort")}
            </ActionTile>
            <ActionTile
              icon={<SparklesIcon aria-hidden />}
              onClick={closeThen(onOpenAnimation)}
            >
              {t("features.studio.animation.title")}
            </ActionTile>
            {video ? (
              <ActionTile
                icon={<MoveIcon aria-hidden />}
                pressed={moving}
                onClick={closeThen(onToggleMove)}
              >
                {t("features.studio.video.moveShort")}
              </ActionTile>
            ) : null}
          </div>
        ) : null}
        <List variant="subtle">
          {video?.hasAudio ? (
            <ListSwitch
              icon={
                muted ? (
                  <VolumeXIcon aria-hidden />
                ) : (
                  <Volume2Icon aria-hidden />
                )
              }
              checked={!muted}
              onCheckedChange={onToggleMute}
            >
              {t("features.studio.video.sound")}
            </ListSwitch>
          ) : null}
          {target ? (
            <ListButton
              icon={<ClockIcon aria-hidden />}
              navigates
              onClick={closeThen(onOpenTiming)}
            >
              {t("features.studio.edit.timing")}
            </ListButton>
          ) : null}
          <ListButton
            icon={<FilmIcon aria-hidden />}
            onClick={closeThen(onToggleTimeline)}
          >
            {t(
              `features.studio.${timelineOpen ? "timeline.close" : "edit.openTimeline"}`,
            )}
          </ListButton>
          {target && clipActions.canRaise ? (
            <ListButton
              icon={<LayersIcon aria-hidden />}
              onClick={closeThen(clipActions.raise)}
            >
              {t("features.studio.timeline.raise")}
            </ListButton>
          ) : null}
          {target && clipActions.canLower ? (
            <ListButton
              icon={<LayersIcon aria-hidden />}
              onClick={closeThen(clipActions.lower)}
            >
              {t("features.studio.timeline.lower")}
            </ListButton>
          ) : null}
          {video && clipActions.restore ? (
            <ListButton
              icon={<RotateCcwIcon aria-hidden />}
              onClick={closeThen(clipActions.restore)}
            >
              {t("features.studio.timeline.restoreShort")}
            </ListButton>
          ) : null}
        </List>
        {target ? (
          <List variant="subtle">
            <ListButton
              destructive
              icon={<TrashIcon aria-hidden />}
              onClick={closeThen(onDelete)}
            >
              {t("features.studio.editor.delete")}
            </ListButton>
          </List>
        ) : null}
      </div>
    </ResponsivePanel>
  );
}
