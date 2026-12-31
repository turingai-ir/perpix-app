import { FilmIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useInfiniteUserFiles } from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";
import { formatSize } from "../../model/design-sizes";
import { formatLength } from "@/shared/utils/persian-format";

/** The kinds of video in the gallery that a browser can open. */
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"] as const;

export interface GalleryVideoMeta {
  width?: number | null;
  height?: number | null;
  duration?: number | null;
}

/** "۱۰۸۰ × ۱۹۲۰ · 0:12.0", or just the length when the size is not known; empty when neither is. */
const galleryDetail = (
  meta:
    | {
        width?: number | null;
        height?: number | null;
        duration_seconds?: number | null;
      }
    | null
    | undefined,
): string => {
  const length = meta?.duration_seconds
    ? formatLength(meta.duration_seconds)
    : "";
  if (meta?.width && meta?.height) {
    const size = formatSize(meta.width, meta.height);
    return length ? `${size} · ${length}` : size;
  }
  return length;
};

interface VideoGalleryListProps {
  enabled: boolean;
  disabled: boolean;
  onPick: (fileId: string, name: string, meta?: GalleryVideoMeta) => void;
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
      <p className="text-body text-muted-foreground">
        {t("features.studio.video.galleryLoading")}
      </p>
    );
  }
  if (isError) {
    return (
      <p className="text-body text-destructive">
        {t("features.studio.video.galleryFailed")}
      </p>
    );
  }
  if (files.length === 0) {
    return (
      <p className="text-body text-muted-foreground">
        {t("features.studio.video.galleryEmpty")}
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
                onClick={() =>
                  file.uuid &&
                  onPick(file.uuid, file.file_name, {
                    width: file.media_metadata?.width,
                    height: file.media_metadata?.height,
                    duration: file.media_metadata?.duration_seconds,
                  })
                }
              >
                <FilmIcon aria-hidden />
                <span className="truncate">{file.file_name}</span>
                {galleryDetail(file.media_metadata) ? (
                  <span className="ms-auto shrink-0 text-footnote text-muted-foreground tabular-nums">
                    {galleryDetail(file.media_metadata)}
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
          {t("features.studio.video.galleryMore")}
        </Button>
      ) : null}
    </div>
  );
}
