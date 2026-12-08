import type { ReactNode } from "react";
import {
  ArrowCounterClockwiseIcon,
  ArrowsOutCardinalIcon,
  ClockIcon,
  CopyIcon,
  FilmStripIcon,
  PaintBucketIcon,
  ScissorsIcon,
  ShapesIcon,
  SparkleIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
  StackIcon,
  TextTIcon,
  TrashIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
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
  disabled,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  variant?: "subtle" | "tinted" | "destructive";
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant={variant}
      disabled={disabled}
      onClick={onClick}
      className="justify-start gap-2.5 px-3"
    >
      {icon}
      <span className="truncate">{label}</span>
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
      <div className="flex flex-col gap-section">
        {targetObject ? (
          <section className="flex flex-col gap-group">
            <h3 className="text-subhead font-semibold">
              {t("features.studio.more.clipSection")}
            </h3>
            <div className="grid grid-cols-2 gap-2">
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
              {isVideo && clipActions.restore ? (
                <ActionTile
                  icon={<ArrowCounterClockwiseIcon aria-hidden />}
                  label={t("features.studio.timeline.restoreShort")}
                  onClick={closeThen(clipActions.restore)}
                />
              ) : null}
              {isVideo ? (
                <ActionTile
                  icon={<ArrowsOutCardinalIcon aria-hidden />}
                  label={t("features.studio.video.move")}
                  variant={moving ? "tinted" : "subtle"}
                  onClick={closeThen(onToggleMove)}
                />
              ) : null}
              {isVideo && targetObject.hasAudio ? (
                <ActionTile
                  icon={
                    muted ? (
                      <SpeakerSlashIcon aria-hidden />
                    ) : (
                      <SpeakerHighIcon aria-hidden />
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
              <ActionTile
                icon={<ClockIcon aria-hidden />}
                label={t("features.studio.more.timing")}
                onClick={closeThen(onOpenTiming)}
              />
              <ActionTile
                icon={<SparkleIcon aria-hidden />}
                label={t("features.studio.animation.title")}
                onClick={closeThen(onOpenAnimation)}
              />
              {clipActions.canRaise ? (
                <ActionTile
                  icon={<StackIcon aria-hidden />}
                  label={t("features.studio.timeline.raise")}
                  onClick={closeThen(clipActions.raise)}
                />
              ) : null}
              {clipActions.canLower ? (
                <ActionTile
                  icon={<StackIcon aria-hidden />}
                  label={t("features.studio.timeline.lower")}
                  onClick={closeThen(clipActions.lower)}
                />
              ) : null}
              <ActionTile
                icon={<FilmStripIcon aria-hidden />}
                label={t(
                  timelineOpen
                    ? "features.studio.timeline.close"
                    : "features.studio.more.openTimeline",
                )}
                variant={timelineOpen ? "tinted" : "subtle"}
                onClick={closeThen(onToggleTimeline)}
              />
              <ActionTile
                icon={<TrashIcon aria-hidden />}
                label={t("features.studio.editor.delete")}
                variant="destructive"
                onClick={closeThen(onDeleteTarget)}
              />
            </div>
          </section>
        ) : null}

        <section className="flex flex-col gap-group">
          <h3 className="text-subhead font-semibold">
            {t("features.studio.more.canvasSection")}
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <ActionTile
              icon={<VideoCameraIcon aria-hidden />}
              label={t("features.studio.editor.addVideo")}
              onClick={closeThen(() => onAddKind("video"))}
            />
            <ActionTile
              icon={<TextTIcon aria-hidden />}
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
            {!targetObject ? (
              <ActionTile
                icon={<FilmStripIcon aria-hidden />}
                label={t(
                  timelineOpen
                    ? "features.studio.timeline.close"
                    : "features.studio.more.openTimeline",
                )}
                variant={timelineOpen ? "tinted" : "subtle"}
                onClick={closeThen(onToggleTimeline)}
              />
            ) : null}
          </div>
        </section>
      </div>
    </ResponsivePanel>
  );
}
