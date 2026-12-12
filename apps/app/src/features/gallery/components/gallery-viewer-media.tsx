import { useState } from "react";
import { ImageOffIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { GalleryMediaType } from "../model/types";
import { cn } from "@/shared/lib/utils";

interface Props {
  url?: string;
  name: string;
  mediaType: GalleryMediaType;
  zoomed: boolean;
}
export function GalleryViewerMedia({ url, name, mediaType, zoomed }: Props) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  if (!url || failed)
    return (
      <div className="flex flex-col items-center gap-4 text-muted-foreground">
        <ImageOffIcon className="size-10" />
        <p>{t("pages.gallery.studio.previewError")}</p>
        {url && (
          <Button
            variant="outline"
            className="h-11"
            onClick={() => {
              setFailed(false);
              setAttempt(attempt + 1);
            }}
          >
            {t("pages.gallery.studio.retryPreview")}
          </Button>
        )}
      </div>
    );
  if (mediaType === "image")
    return (
      <div
        dir="ltr"
        className="size-full [scrollbar-width:thin] overflow-auto overscroll-contain"
      >
        <img
          key={attempt}
          src={url}
          alt={name}
          draggable={false}
          onError={() => setFailed(true)}
          className={cn(
            "block size-full max-w-none origin-center scale-100 object-contain transition-transform duration-240 ease-out-quint select-none [-webkit-user-drag:none] motion-reduce:duration-[0.01ms]",
            zoomed && "scale-200 cursor-zoom-out",
          )}
        />
      </div>
    );
  // User uploads do not currently include caption tracks.

  if (mediaType === "video")
    return (
      // oxlint-disable-next-line jsx-a11y/media-has-caption -- User uploads have no caption tracks.
      <video
        key={attempt}
        src={url}
        controls
        playsInline
        preload="metadata"
        onError={() => setFailed(true)}
        className="max-h-full max-w-full"
      />
    );

  return (
    // oxlint-disable-next-line jsx-a11y/media-has-caption -- User uploads have no caption tracks.
    <audio
      key={attempt}
      src={url}
      controls
      preload="metadata"
      onError={() => setFailed(true)}
      className="w-full max-w-xl"
    />
  );
}
