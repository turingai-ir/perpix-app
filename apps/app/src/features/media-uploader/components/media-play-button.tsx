import { PauseIcon, PlayIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { useMediaPreview } from "../hooks/use-media-preview";

interface MediaPlayButtonProps {
  file?: File;
  src?: string;
}

/** A small player for an attached video or sound: one button, no timeline. */
export function MediaPlayButton({
  kind,
  ...source
}: MediaPlayButtonProps & { kind: "audio" | "video" }) {
  return kind === "video" ? (
    <VideoPlayer {...source} />
  ) : (
    <AudioPlayer {...source} />
  );
}

function PlayButton({
  isPlaying,
  disabled,
  onClick,
}: {
  isPlaying: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const { t } = useAppTranslate();
  const Icon = isPlaying ? PauseIcon : PlayIcon;
  return (
    <Button
      type="button"
      variant="clear"
      size="icon-sm"
      className="absolute inset-0 m-auto"
      aria-label={t(
        isPlaying
          ? "features.mediaUploader.actions.pause"
          : "features.mediaUploader.actions.play",
      )}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

function VideoPlayer({ file, src }: MediaPlayButtonProps) {
  const { isPlaying, mediaSrc, mediaProps, togglePlayback } =
    useMediaPreview<HTMLVideoElement>(file, src);
  return (
    <>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
      <video {...mediaProps} playsInline preload="metadata" />
      <PlayButton
        isPlaying={isPlaying}
        disabled={!mediaSrc}
        onClick={togglePlayback}
      />
    </>
  );
}

function AudioPlayer({ file, src }: MediaPlayButtonProps) {
  const { isPlaying, mediaSrc, mediaProps, togglePlayback } =
    useMediaPreview<HTMLAudioElement>(file, src);
  return (
    <>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
      <audio {...mediaProps} preload="metadata" />
      <PlayButton
        isPlaying={isPlaying}
        disabled={!mediaSrc}
        onClick={togglePlayback}
      />
    </>
  );
}
