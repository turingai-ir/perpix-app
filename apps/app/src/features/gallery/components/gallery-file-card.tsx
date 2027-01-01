import { memo } from "react";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { FileFacts, useVisibleFilePreview } from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { GalleryPreview } from "./gallery-preview";
import { GalleryFallback } from "./gallery-fallback";
import { GalleryActions } from "./gallery-actions";
import { GalleryAffordance } from "./gallery-affordance";
import {
  GalleryCardShell,
  cardBodyClass,
  cardFactsClass,
} from "./gallery-card-shell";
import { cn } from "@/shared/lib/utils";
import { getGalleryMediaType } from "../model/gallery";
import type { GalleryFile } from "../model/types";

interface Props {
  file: GalleryFile;
  index: number;
  compact: boolean;
  onOpen: (fileUuid: string, trigger: HTMLButtonElement) => void;
}
export const GalleryFileCard = memo(function GalleryFileCard({
  file,
  index,
  compact,
  onOpen,
}: Props) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { ref, visible, getFilePreviewState } = useVisibleFilePreview(
    file.uuid,
  );
  const previewUrls = getFilePreviewState.data;
  const isPreviewLoading = getFilePreviewState.isPending;
  const name = file.file_name || t("common.emptyTitle");
  const mediaType = getGalleryMediaType(file.content_type);
  return (
    <GalleryCardShell ref={ref} delay={Math.min(index, 7) * 35}>
      <button
        type="button"
        aria-label={name}
        onClick={(event) => onOpen(file.uuid, event.currentTarget)}
        className={cn(
          "relative block w-full cursor-zoom-in overflow-hidden bg-muted focus-ring-inset outline-none",
          compact ? "aspect-square" : "aspect-4/3",
        )}
      >
        {previewUrls?.preview_url && (mediaType !== "video" || visible) && (
          <GalleryPreview
            key={previewUrls.preview_url}
            mediaType={mediaType}
            previewUrl={previewUrls.preview_url}
            thumbnailUrl={previewUrls.thumbnail_url}
            fileName={name}
            compact={compact}
            eager={index < 4}
          />
        )}
        {!previewUrls?.preview_url && isPreviewLoading && (
          <Skeleton className="size-full rounded-none motion-reduce:animate-none" />
        )}
        {!previewUrls?.preview_url && !isPreviewLoading && (
          <GalleryFallback mediaType={mediaType} />
        )}
        <GalleryAffordance video={mediaType === "video"} />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-b from-transparent from-60% to-night/16"
        />
      </button>
      <div className={cn(cardBodyClass, compact && "max-sm:justify-center")}>
        <div
          className={cn("min-w-0 max-md:contents", compact && "max-sm:hidden")}
        >
          <h2
            className="truncate text-subhead font-semibold max-md:w-full"
            dir="auto"
            title={name}
          >
            {name}
          </h2>
          <span className="block text-caption text-muted-foreground">
            {t(`pages.gallery.mediaTypes.${mediaType}`)}
          </span>
        </div>
        <GalleryActions file={file} downloadUrl={previewUrls?.download_url} />
      </div>
      <div className={cn(cardFactsClass, compact && "hidden")}>
        <FileFacts file={file} />
      </div>
    </GalleryCardShell>
  );
});
