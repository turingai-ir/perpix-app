import {
  AudioLinesIcon,
  FilmIcon,
  ImageIcon,
} from "@animateicons/react/lucide";

import { IconWell } from "@perpix/ui/components/icon-well";
import { HUE_CLASS, type Hue } from "@perpix/ui/lib/hue";
import { cn } from "@perpix/ui/lib/utils";
import { AREA_HUES } from "@/shared/lib/area-hues";
import type { FilePreviewUrls, UserFileItem } from "@/features/file-manager";
import { DASHBOARD_FILE_MEDIA_CLASS } from "../model/dashboard-styles";

interface DashboardFileVisualProps {
  file: UserFileItem;
  preview?: FilePreviewUrls;
}

export function DashboardFileVisual({
  file,
  preview,
}: DashboardFileVisualProps) {
  if (file.content_type.startsWith("image/") && preview?.preview_url) {
    return (
      <img
        src={preview.preview_url}
        alt=""
        loading="lazy"
        decoding="async"
        className={DASHBOARD_FILE_MEDIA_CLASS}
      />
    );
  }
  if (file.content_type.startsWith("video/") && preview?.preview_url) {
    return (
      <video
        src={preview.preview_url}
        muted
        playsInline
        preload="metadata"
        className={DASHBOARD_FILE_MEDIA_CLASS}
      />
    );
  }
  let MediaIcon = AudioLinesIcon;
  let hue: Hue = AREA_HUES.studio;
  if (file.content_type.startsWith("video/")) {
    MediaIcon = FilmIcon;
    hue = AREA_HUES.video;
  } else if (file.content_type.startsWith("image/")) {
    MediaIcon = ImageIcon;
    hue = AREA_HUES.image;
  }

  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center bg-(--hue-soft) pb-6",
        HUE_CLASS[hue],
      )}
    >
      <IconWell hue={hue} size="lg">
        <MediaIcon />
      </IconWell>
    </div>
  );
}
