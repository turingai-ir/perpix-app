import type { FC } from "react";
import {
  FileMusicIcon,
  FilmIcon,
  ImageIcon as ImageIcon,
} from "@animateicons/react/lucide";

import type { GalleryMediaType } from "../model/types";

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
      className="flex h-full w-full items-center justify-center bg-radial from-primary/10 to-transparent text-muted-foreground"
    >
      <span className="grid size-16 place-items-center rounded-2xl border border-border/60 bg-background/70">
        <Icon className="size-7" />
      </span>
    </div>
  );
};
