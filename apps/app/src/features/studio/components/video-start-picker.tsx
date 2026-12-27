import { useRef, useState } from "react";
import {
  RefreshCwIcon,
  SmartphoneIcon,
  FilmIcon,
} from "@animateicons/react/lucide";

import { IconWell } from "@perpix/ui/components/icon-well";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";
import { AREA_HUES } from "@/shared/lib/area-hues";
import { useAppTranslate } from "@/shared/hooks";
import type { PickedCreateVideo } from "../hooks/use-create-video-design";
import { fitCanvasSize, formatSize } from "../model/design-sizes";
import { formatLength } from "@/shared/utils/persian-format";
import { VIDEO_ACCEPT, videoErrorKey } from "../objects/video/video-errors";
import { RecordButton } from "../recorder/record-button";
import { VideoGalleryList } from "../objects/video/video-gallery-list";
import {
  captureVideoPoster,
  preparePlayableVideo,
} from "../services/video-media";

interface VideoStartPickerProps {
  open: boolean;
  disabled: boolean;
  selected: PickedCreateVideo | null;
  onSelect: (video: PickedCreateVideo, suggestedName: string) => void;
  onClear: () => void;
}

const orientationKey = (width: number, height: number): string => {
  if (width === height) return "features.studio.create.orientationSquare";
  return width > height
    ? "features.studio.create.orientationLandscape"
    : "features.studio.create.orientationPortrait";
};

/** Lets the user pick a local or gallery video so the new canvas adopts the video's own dimensions. */
export function VideoStartPicker({
  open,
  disabled,
  selected,
  onSelect,
  onClear,
}: VideoStartPickerProps) {
  const { t } = useAppTranslate();
  const picker = useRef<HTMLInputElement>(null);
  const [probing, setProbing] = useState(false);
  const [dragging, setDragging] = useState(false);

  const pickFile = async (file: File | undefined) => {
    if (!file || disabled || probing) return;
    setProbing(true);
    try {
      const prepared = await preparePlayableVideo(file);
      const poster = await captureVideoPoster(prepared.file);
      if (prepared.converted) {
        toast.info(t("features.studio.video.converted"));
      }
      onSelect(
        { kind: "local", file: prepared.file, probed: prepared.probed, poster },
        file.name,
      );
    } catch (error) {
      toast.error(t(videoErrorKey(error)));
    } finally {
      setProbing(false);
    }
  };

  if (selected) {
    const name = selected.kind === "local" ? selected.file.name : selected.name;
    const rawW =
      selected.kind === "local" ? selected.probed.width : selected.meta?.width;
    const rawH =
      selected.kind === "local"
        ? selected.probed.height
        : selected.meta?.height;
    const duration =
      selected.kind === "local"
        ? selected.probed.duration
        : selected.meta?.duration;
    const size = rawW && rawH ? fitCanvasSize(rawW, rawH) : null;
    const poster = selected.kind === "local" ? selected.poster : null;

    return (
      <div
        className="flex items-center gap-3 rounded-card glass-flat p-3"
        data-testid="create-video-preview"
      >
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-control bg-muted">
          {poster ? (
            <img src={poster} alt="" className="size-full object-contain" />
          ) : (
            <FilmIcon className="size-6 text-muted-foreground" aria-hidden />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Typography variant="subhead" truncate>
            <bdi>{name}</bdi>
          </Typography>
          <div className="flex flex-wrap items-center gap-1.5">
            {size ? (
              <>
                <Typography
                  render={<span />}
                  variant="footnote"
                  tone="muted"
                  numeric
                >
                  {formatSize(size.width, size.height)}
                  {duration ? ` · ${formatLength(duration)}` : ""}
                </Typography>
                <Badge variant="subtle">
                  {t(orientationKey(size.width, size.height))}
                </Badge>
              </>
            ) : (
              <Typography variant="footnote" tone="muted">
                {t("features.studio.create.videoSizeUnknown")}
              </Typography>
            )}
          </div>
        </div>
        <Button
          type="button"
          variant="subtle"
          size="sm"
          disabled={disabled}
          onClick={onClear}
        >
          <RefreshCwIcon aria-hidden />
          {t("features.studio.create.changeVideo")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-block" aria-busy={probing}>
      <button
        type="button"
        disabled={disabled || probing}
        onClick={() => picker.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled && !probing) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void pickFile(event.dataTransfer.files?.[0]);
        }}
        {...iconAnimationProps(disabled || probing)}
        className={cn(
          "flex min-h-32 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-card border border-dashed border-border bg-muted/40 px-4 py-5 text-center focus-ring transition-colors duration-(--duration-press) hover:border-primary/40 hover:bg-muted/70 disabled:pointer-events-none disabled:opacity-50",
          dragging && "border-primary bg-primary/10",
        )}
      >
        <IconWell hue={AREA_HUES.studio}>
          <SmartphoneIcon className="size-5" aria-hidden />
        </IconWell>
        <Typography render={<span />} variant="subhead" weight="medium">
          {probing
            ? t("features.studio.create.readingVideo")
            : t("features.studio.create.pickVideo")}
        </Typography>
        <Typography render={<span />} variant="footnote" tone="muted">
          {t("features.studio.create.videoHint")}
        </Typography>
      </button>
      <input
        ref={picker}
        type="file"
        accept={VIDEO_ACCEPT}
        hidden
        data-testid="create-video-file-input"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void pickFile(file);
        }}
      />
      <RecordButton
        disabled={disabled || probing}
        onRecorded={(file) => void pickFile(file)}
      />
      <div className="gap-tight flex flex-col">
        <Typography variant="subhead">
          {t("features.studio.video.fromGallery")}
        </Typography>
        <VideoGalleryList
          enabled={open}
          disabled={disabled || probing}
          onPick={(fileId, name, meta) =>
            onSelect({ kind: "gallery", fileId, name, meta }, name)
          }
        />
      </div>
    </div>
  );
}
