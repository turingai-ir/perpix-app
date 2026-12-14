import type { ReactNode } from "react";
import {
  RotateCcwIcon,
  MoveIcon,
  ClockIcon,
  CopyIcon,
  FilmIcon,
  PaintBucketIcon,
  ScissorsIcon,
  ShapesIcon,
  SparklesIcon,
  Volume2Icon,
  VolumeXIcon,
  LayersIcon,
  TypeIcon,
  TrashIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { ClipActions } from "../hooks/use-clip-actions";
import { canSplitAt } from "../model/clip-edits";
import type { DesignObject } from "../objects/registry";
import { ResponsivePanel } from "./responsive-panel";

interface MoreToolsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetObject: DesignObject | null;
  playheadTime: number;
  moving: boolean;
  onToggleMove: () => void;
  onToggleMute: () => void;
  clipActions: ClipActions;
  timelineOpen: boolean;
  onToggleTimeline: () => void;
  onOpenTiming: () => void;
  onOpenAnimation: () => void;
  onDeleteTarget: () => void;
  onAddKind: (kind: string) => void;
}

function ActionTile({
  icon,
  label,
  variant = "subtle",
  layout = "tile",
  disabled,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  variant?: "subtle" | "tinted" | "destructive";
  layout?: "tile" | "row";
  disabled?: boolean;
  onClick: () => void;
}) {
  const badgeTone =
    variant === "tinted"
      ? "bg-primary/20 text-primary"
      : variant === "destructive"
        ? "bg-destructive/15 text-destructive"
        : "bg-foreground/[0.08] text-foreground/85";

  if (layout === "row") {
    return (
      <Button
        variant={variant}
        disabled={disabled}
        onClick={onClick}
        className="h-auto w-full justify-start gap-3 rounded-card px-3 py-2.5 text-start"
      >
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full ${badgeTone}`}
        >
          {icon}
        </span>
        <span className="text-footnote leading-snug font-medium whitespace-normal">
          {label}
        </span>
      </Button>
    );
  }

  return (
    <Button
      variant={variant}
      disabled={disabled}
      onClick={onClick}
      className="h-auto min-h-[4.75rem] flex-col items-center justify-center gap-2 rounded-card px-2.5 py-3 text-center"
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${badgeTone}`}
      >
        {icon}
      </span>
      <span className="text-caption leading-snug font-medium whitespace-normal">
        {label}
      </span>
    </Button>
  );
}

/** Secondary and power-user tools tucked cleanly out of the primary 4-5 action dock. */
export function MoreToolsPanel({
  open,
  onOpenChange,
  targetObject,
  playheadTime,
  moving,
  onToggleMove,
  onToggleMute,
  clipActions,
  timelineOpen,
  onToggleTimeline,
  onOpenTiming,
  onOpenAnimation,
  onDeleteTarget,
  onAddKind,
}: MoreToolsPanelProps) {
  const { t } = useAppTranslate();
  const closeThen = (fn: () => void) => () => {
    onOpenChange(false);
    fn();
  };
  const isVideo = targetObject?.kind === "video";
  const muted = isVideo && targetObject.volume === 0;
  const hasLayerActions = clipActions.canRaise || clipActions.canLower;

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t("features.studio.more.title")}
      closeLabel={t("features.studio.close")}
      footer={
        <Button variant="subtle" onClick={() => onOpenChange(false)}>
          {t("features.studio.close")}
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-2.5">
          <Typography
            render={<h3 />}
            variant="footnote"
            weight="semibold"
            tone="muted"
          >
            {t("features.studio.more.canvasSection")}
          </Typography>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <ActionTile
              icon={<VideoIcon aria-hidden />}
              label={t("features.studio.editor.addVideo")}
              onClick={closeThen(() => onAddKind("video"))}
            />
            <ActionTile
              icon={<TypeIcon aria-hidden />}
              label={t("features.studio.editor.addText")}
              onClick={closeThen(() => onAddKind("text"))}
            />
            <ActionTile
              icon={<ShapesIcon aria-hidden />}
              label={t("features.studio.editor.addIcon")}
              onClick={closeThen(() => onAddKind("icon"))}
            />
            <ActionTile
              icon={<PaintBucketIcon aria-hidden />}
              label={t("features.studio.dock.categories.background")}
              onClick={closeThen(() => onAddKind("background"))}
            />
          </div>
          <ActionTile
            layout="row"
            icon={<FilmIcon aria-hidden />}
            label={t(
              timelineOpen
                ? "features.studio.timeline.close"
                : "features.studio.more.openTimeline",
            )}
            variant={timelineOpen ? "tinted" : "subtle"}
            onClick={closeThen(onToggleTimeline)}
          />
        </section>

        {targetObject ? (
          <>
            <section className="flex flex-col gap-2.5">
              <Typography
                render={<h3 />}
                variant="footnote"
                weight="semibold"
                tone="muted"
              >
                {t("features.studio.more.clipSection")}
              </Typography>
              <div className="grid grid-cols-2 gap-2 [&>*:last-child:nth-child(odd)]:col-span-2">
                <ActionTile
                  icon={<ScissorsIcon aria-hidden />}
                  label={t("features.studio.timeline.split")}
                  disabled={!canSplitAt(targetObject, playheadTime)}
                  onClick={closeThen(clipActions.split)}
                />
                <ActionTile
                  icon={<CopyIcon aria-hidden />}
                  label={t("features.studio.timeline.duplicateShort")}
                  onClick={closeThen(clipActions.duplicate)}
                />
                <ActionTile
                  icon={<ClockIcon aria-hidden />}
                  label={t("features.studio.more.timing")}
                  onClick={closeThen(onOpenTiming)}
                />
                <ActionTile
                  icon={<SparklesIcon aria-hidden />}
                  label={t("features.studio.animation.title")}
                  onClick={closeThen(onOpenAnimation)}
                />
                {isVideo ? (
                  <ActionTile
                    icon={<MoveIcon aria-hidden />}
                    label={t("features.studio.video.move")}
                    variant={moving ? "tinted" : "subtle"}
                    onClick={closeThen(onToggleMove)}
                  />
                ) : null}
                {isVideo && targetObject.hasAudio ? (
                  <ActionTile
                    icon={
                      muted ? (
                        <VolumeXIcon aria-hidden />
                      ) : (
                        <Volume2Icon aria-hidden />
                      )
                    }
                    label={t(
                      muted
                        ? "features.studio.video.soundOn"
                        : "features.studio.video.mute",
                    )}
                    onClick={closeThen(onToggleMute)}
                  />
                ) : null}
                {isVideo && clipActions.restore ? (
                  <ActionTile
                    icon={<RotateCcwIcon aria-hidden />}
                    label={t("features.studio.timeline.restoreShort")}
                    onClick={closeThen(clipActions.restore)}
                  />
                ) : null}
              </div>
            </section>

            {hasLayerActions ? (
              <section className="flex flex-col gap-2.5">
                <Typography
                  render={<h3 />}
                  variant="footnote"
                  weight="semibold"
                  tone="muted"
                >
                  {t("features.studio.more.layer")}
                </Typography>
                <div className="grid grid-cols-2 gap-2 [&>*:last-child:nth-child(odd)]:col-span-2">
                  {clipActions.canRaise ? (
                    <ActionTile
                      layout={clipActions.canLower ? "tile" : "row"}
                      icon={<LayersIcon aria-hidden />}
                      label={t("features.studio.timeline.raise")}
                      onClick={closeThen(clipActions.raise)}
                    />
                  ) : null}
                  {clipActions.canLower ? (
                    <ActionTile
                      layout={clipActions.canRaise ? "tile" : "row"}
                      icon={<LayersIcon aria-hidden />}
                      label={t("features.studio.timeline.lower")}
                      onClick={closeThen(clipActions.lower)}
                    />
                  ) : null}
                </div>
              </section>
            ) : null}

            <div className="border-t border-foreground/[0.08] pt-3">
              <ActionTile
                layout="row"
                icon={<TrashIcon aria-hidden />}
                label={t("features.studio.editor.delete")}
                variant="destructive"
                onClick={closeThen(onDeleteTarget)}
              />
            </div>
          </>
        ) : null}
      </div>
    </ResponsivePanel>
  );
}
