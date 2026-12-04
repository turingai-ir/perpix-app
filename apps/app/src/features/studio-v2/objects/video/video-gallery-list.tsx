import { FilmStripIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { useInfiniteUserFiles } from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";
import { formatTime } from "../../model/timeline";

/** The kinds of video in the gallery that a browser can open. */
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"] as const;

interface VideoGalleryListProps {
  enabled: boolean;
  disabled: boolean;
  onPick: (fileId: string, name: string) => void;
}

/** The user's own videos in the gallery, newest first, a page at a time. */
export function VideoGalleryList({
  enabled,
  disabled,
  onPick,
}: VideoGalleryListProps) {
  const { t } = useAppTranslate();
  const { getUserFilesState } = useInfiniteUserFiles({
    contentTypes: VIDEO_TYPES,
    enabled,
  });
  const {
    data,
    isPending,
    isError,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = getUserFilesState;
  const files = (data?.pages ?? []).flatMap((page) => page.files);

  if (isPending) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("features.studioV2.video.galleryLoading")}
      </p>
    );
  }
  if (isError) {
    return (
      <p className="text-sm text-destructive">
        {t("features.studioV2.video.galleryFailed")}
      </p>
    );
  }
  if (files.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("features.studioV2.video.galleryEmpty")}
      </p>
    );
  }

  return (
    <div className="gap-tight flex flex-col">
      <ul className="gap-tight flex flex-col" data-testid="video-gallery">
        {files.map((file) =>
          file.uuid ? (
            <li key={file.uuid}>
              <Button
                variant="subtle"
                className="w-full justify-start"
                disabled={disabled}
                onClick={() => file.uuid && onPick(file.uuid, file.file_name)}
              >
                <FilmStripIcon aria-hidden />
                <span className="truncate">{file.file_name}</span>
                {file.media_metadata?.duration_seconds ? (
                  <span className="ms-auto text-muted-foreground tabular-nums">
                    {formatTime(file.media_metadata.duration_seconds)}
                  </span>
                ) : null}
              </Button>
            </li>
          ) : null,
        )}
      </ul>
      {hasNextPage ? (
        <Button
          variant="subtle"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {t("features.studioV2.video.galleryMore")}
        </Button>
      ) : null}
    </div>
  );
}
