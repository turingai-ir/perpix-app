import {
  ClockIcon,
  CopyIcon,
  FilmIcon,
  LayersIcon,
  RotateCcwIcon,
  ScissorsIcon,
  ZapIcon,
  TrashIcon,
  Volume2Icon,
  VolumeXIcon,
} from "@animateicons/react/lucide";

import { ActionTile } from "@perpix/ui/components/action-tile";
import { Button } from "@perpix/ui/components/button";
import { List, ListButton } from "@perpix/ui/components/list";
import { Slider } from "@perpix/ui/components/slider";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import type { ClipActions } from "../hooks/use-clip-actions";
import { canSplitAt } from "../model/clip-edits";
import { speedFits } from "../model/pauses";
import { CLIP_SPEEDS, speedOf } from "../model/skips";
import type { DesignObject } from "../objects/registry";
import { ResponsivePanel } from "./responsive-panel";

interface EditToolsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What the tools act on: the selected object, or the video on screen. */
  target: DesignObject | null;
  playheadTime: number;
  onChangeVolume: (volume: number) => void;
  onChangeSpeed: (speed: number) => void;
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
  onChangeVolume,
  onChangeSpeed,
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
  const volumePercent = Math.round((video?.volume ?? 1) * 100);
  const muted = volumePercent === 0;
  const speed = video ? speedOf(video) : 1;
  const canPickSpeed = (value: number) =>
    !video || value === speed || speedFits(video, value);
  const hasDisabledSpeed =
    video !== null && CLIP_SPEEDS.some((value) => !canPickSpeed(value));

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={t(titleKeyOf(target))}
      closeLabel={t("features.studio.close")}
    >
      <div className="flex flex-col gap-block">
        {target ? (
          <div className="grid grid-cols-3 gap-2">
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
              icon={<ZapIcon aria-hidden />}
              onClick={closeThen(onOpenAnimation)}
            >
              {t("features.studio.animation.title")}
            </ActionTile>
          </div>
        ) : null}
        <List variant="subtle">
          {video?.hasAudio ? (
            <div className="flex flex-col gap-2 px-inset py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    aria-label={t(
                      muted
                        ? "features.studio.video.soundOn"
                        : "features.studio.video.mute",
                    )}
                    onClick={() => onChangeVolume(muted ? 1 : 0)}
                  >
                    {muted ? (
                      <VolumeXIcon aria-hidden />
                    ) : (
                      <Volume2Icon aria-hidden />
                    )}
                  </Button>
                  <Typography variant="subhead" weight="medium">
                    {t("features.studio.video.volume")}
                  </Typography>
                </div>
                <Typography variant="footnote" tone="muted" numeric>
                  {formatCount(volumePercent)}٪
                </Typography>
              </div>
              <Slider
                aria-label={t("features.studio.video.volume")}
                min={0}
                max={100}
                step={5}
                value={[volumePercent]}
                onValueChange={(next) => {
                  const raw = Array.isArray(next) ? next[0] : next;
                  if (typeof raw === "number") onChangeVolume(raw / 100);
                }}
              />
            </div>
          ) : null}
          {video ? (
            <div className="flex flex-col gap-2 px-inset py-3">
              <Typography variant="subhead" weight="medium">
                {t("features.studio.video.speed")}
              </Typography>
              <ToggleGroup
                aria-label={t("features.studio.video.speed")}
                className="w-full"
                value={[String(speed)]}
                onValueChange={([next]) => {
                  const chosen = CLIP_SPEEDS.find(
                    (value) => String(value) === next,
                  );
                  if (
                    chosen !== undefined &&
                    chosen !== speed &&
                    canPickSpeed(chosen)
                  ) {
                    onChangeSpeed(chosen);
                  }
                }}
              >
                {CLIP_SPEEDS.map((value) => (
                  <ToggleGroupItem
                    key={value}
                    value={String(value)}
                    disabled={!canPickSpeed(value)}
                    className="flex-1 px-1 text-caption tabular-nums"
                  >
                    <span dir="ltr">{formatCount(value)}×</span>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <Typography variant="footnote" tone="muted">
                {t(
                  hasDisabledSpeed
                    ? "features.studio.video.speedLimitHint"
                    : "features.studio.video.speedHint",
                )}
              </Typography>
            </div>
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
