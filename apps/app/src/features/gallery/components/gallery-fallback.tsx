import type { FC } from "react";
import { FileMusicIcon, FilmIcon, ImageIcon } from "@animateicons/react/lucide";

import { IconWell } from "@perpix/ui/components/icon-well";
import { HUE_CLASS, type Hue } from "@perpix/ui/lib/hue";
import { cn } from "@perpix/ui/lib/utils";
import { AREA_HUES } from "@/shared/lib/area-hues";
import type { GalleryMediaType } from "../model/types";

const HUES: Record<GalleryMediaType, Hue> = {
  image: AREA_HUES.image,
  video: AREA_HUES.video,
  audio: AREA_HUES.studio,
};

export const GalleryFallback: FC<{ mediaType: GalleryMediaType }> = ({
  mediaType,
}) => {
  const Icon = { video: FilmIcon, audio: FileMusicIcon, image: ImageIcon }[
    mediaType
  ];

  return (
    <div
      aria-hidden="true"
      data-gallery-fallback={mediaType}
      className={cn(
        "flex h-full w-full items-center justify-center bg-(--hue-soft)",
        HUE_CLASS[HUES[mediaType]],
      )}
    >
      <IconWell hue={HUES[mediaType]} size="lg">
        <Icon />
      </IconWell>
    </div>
  );
};
