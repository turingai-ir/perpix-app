import {
  CheckIcon,
  FileMusicIcon,
  FilmIcon,
  ImageIcon,
} from "@animateicons/react/lucide";
import type { FC } from "react";

import { Skeleton } from "@perpix/ui/components/skeleton";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import {
  canUseFileForGeneration,
  FileFacts,
  useVisibleFilePreview,
} from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";
import { cn } from "@/shared/lib/utils";
import { APP_I18_KEYS } from "@/shared/i18n";

import type { MediaPreviewType } from "../model/types";
import { formatFileSize, type UserFileWithUuid } from "../model/media-items";

interface UserFileCardProps {
  file: UserFileWithUuid;
  isSelected: boolean;
  isSelectionRemovable?: boolean;
  previewType: MediaPreviewType;
  onSelect: (fileId: string) => void;
}

export const UserFileCard: FC<UserFileCardProps> = ({
  file,
  isSelected,
  isSelectionRemovable = false,
  previewType: fallbackType,
  onSelect,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { ref, getFilePreviewState } = useVisibleFilePreview(file.uuid);
  const previewUrl = getFilePreviewState.data?.preview_url;
  const thumbnailUrl = getFilePreviewState.data?.thumbnail_url;
  const isPreviewError = getFilePreviewState.isError;
  const isPreviewLoading = getFilePreviewState.isPending;
  const unavailable = !canUseFileForGeneration(file);
  let previewType = fallbackType;
  if (file.content_type.startsWith("image/")) previewType = "image";
  if (file.content_type.startsWith("video/")) previewType = "video";
  if (file.content_type.startsWith("audio/")) previewType = "audio";
  previewType = file.media_metadata?.kind ?? previewType;
  const fileName = file.file_name || t("common.emptyTitle");

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={isSelected}
      className={cn(
        "group relative flex min-w-0 flex-col overflow-hidden rounded-control border bg-card text-start focus-ring outline-none disabled:cursor-default",
        isSelected
          ? "border-primary ring-2 ring-primary/20"
          : "hover:border-primary/40",
      )}
      disabled={
        (isSelected && !isSelectionRemovable) || (!isSelected && unavailable)
      }
      onClick={() => onSelect(file.uuid)}
      {...iconAnimationProps(
        (isSelected && !isSelectionRemovable) || (!isSelected && unavailable),
      )}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {!isPreviewError &&
        previewUrl &&
        (previewType === "image" ||
          (previewType === "video" && thumbnailUrl)) ? (
          <img
            loading="lazy"
            decoding="async"
            src={thumbnailUrl || previewUrl}
            alt={fileName}
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-200 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105"
          />
        ) : null}

        {!isPreviewError &&
        previewUrl &&
        previewType === "video" &&
        !thumbnailUrl ? (
          <video
            src={previewUrl}
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-200 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105"
            preload="metadata"
            muted
          />
        ) : null}

        {!isPreviewError && previewUrl && previewType === "audio" ? (
          <div className="flex h-full w-full items-center justify-center">
            <FileMusicIcon className="h-8 w-8 text-muted-foreground" />
          </div>
        ) : null}

        {isPreviewLoading && !previewUrl && (
          <Skeleton className="h-full w-full rounded-none motion-reduce:animate-none" />
        )}

        {(isPreviewError || (!isPreviewLoading && !previewUrl)) && (
          <UserFileFallback previewType={previewType} />
        )}

        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute end-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground motion-safe:transition-opacity motion-safe:duration-150",
            isSelected ? "opacity-100" : "opacity-0",
          )}
        >
          <CheckIcon className="h-4 w-4" />
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-1 p-2">
        <span className="truncate text-footnote font-medium">{fileName}</span>
        <span className="truncate text-caption text-muted-foreground">
          {formatFileSize(file.file_size)}
        </span>
        <FileFacts file={file} forGeneration />
      </div>
    </button>
  );
};

const UserFileFallback: FC<{ previewType: MediaPreviewType }> = ({
  previewType,
}) => {
  const Icon =
    previewType === "video"
      ? FilmIcon
      : previewType === "audio"
        ? FileMusicIcon
        : ImageIcon;

  return (
    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
      <Icon className="h-8 w-8 opacity-60" />
    </div>
  );
};
