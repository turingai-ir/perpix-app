import { PauseIcon, PlayIcon } from "@animateicons/react/lucide";
import type { FC } from "react";

import { useMediaPreview } from "../hooks/use-media-preview";

const VideoPreviewButton: FC<{ file?: File; src?: string }> = ({
  file,
  src,
}) => {
  const { isPlaying, mediaSrc, mediaProps, togglePlayback } =
    useMediaPreview<HTMLVideoElement>(file, src);
  const Icon = isPlaying ? PauseIcon : PlayIcon;

  return (
    <div className="relative h-full w-full">
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        {...mediaProps}
        className="h-full w-full object-cover transition-transform group-hover:scale-105"
        preload="metadata"
      />
      <button
        type="button"
        className="absolute inset-0 m-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-primary/90 text-primary-foreground shadow-sm transition-colors outline-none hover:bg-primary focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
        aria-label={isPlaying ? "Pause video" : "Play video"}
        disabled={!mediaSrc}
        onClick={togglePlayback}
      >
        <Icon className="h-5 w-5" />
      </button>
    </div>
  );
};

export { VideoPreviewButton };
