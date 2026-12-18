import {
  AudioLinesIcon,
  FilmIcon,
  ImageIcon,
} from "@animateicons/react/lucide";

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
  const isVideo = file.content_type.startsWith("video/");
  const isImage = file.content_type.startsWith("image/");
  let MediaIcon = AudioLinesIcon;
  let iconTone = "text-primary";
  if (isVideo) {
    MediaIcon = FilmIcon;
    iconTone = "text-(--video-accent)";
  } else if (isImage) {
    MediaIcon = ImageIcon;
    iconTone = "text-(--image-accent)";
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary/10 via-card to-info/10 pb-6">
      <span className="grid size-14 place-items-center rounded-full border border-border bg-card/90 shadow-raised">
        <MediaIcon className={`size-6 ${iconTone}`} aria-hidden />
      </span>
    </div>
  );
}
