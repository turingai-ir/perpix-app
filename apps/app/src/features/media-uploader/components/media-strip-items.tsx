import { CircleAlertIcon, LoaderCircleIcon } from "@animateicons/react/lucide";
import { useCallback, useRef, type FC } from "react";

import { Skeleton } from "@perpix/ui/components/skeleton";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@perpix/ui/components/dialog";
import {
  FileManagerUploadStatus,
  useFilePreview,
} from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";
import { cn } from "@/shared/lib/utils";
import { APP_I18_KEYS } from "@/shared/i18n";

import { AudioPreviewButton } from "./audio-preview-button";
import {
  DeleteButton,
  EmptyMediaPreview,
  ErrorPreview,
} from "./media-preview-parts";
import { VideoPreviewButton } from "./video-preview-button";
import type {
  LocalMediaItem,
  MediaPreviewType,
  MediaUploadPresentation,
  UploadedMediaItem,
} from "../model/types";

interface MediaPreviewItemProps {
  disabled: boolean;
  item: UploadedMediaItem;
  onDeleteClick?: (id: string) => void;
  previewType: MediaPreviewType;
  presentation?: MediaUploadPresentation;
  index?: number;
}

interface LocalMediaPreviewItemProps {
  disabled: boolean;
  item: LocalMediaItem;
  onDeleteClick?: (fileName: string) => void;
  onRetry?: (file: File) => void | Promise<string | void>;
  previewType: MediaPreviewType;
  presentation?: MediaUploadPresentation;
}

export const MediaPreviewItem: FC<MediaPreviewItemProps> = ({
  disabled,
  item,
  previewType,
  presentation = "default",
  index,
  onDeleteClick,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { getFilePreviewState } = useFilePreview(item.id);

  const isPreviewLoading = getFilePreviewState.isPending;
  const isError = getFilePreviewState.isError;
  const previewUrl = getFilePreviewState.data?.preview_url;
  const canDelete = !!onDeleteClick && !disabled;

  const handleDeleteClick = () => {
    if (!onDeleteClick) return;

    onDeleteClick(item.id);
  };

  return (
    <div
      className={cn(
        "group relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-background",
        presentation === "composer"
          ? "size-20"
          : presentation === "video-dock"
            ? "size-24 rounded-2xl"
            : "size-24",
        isError && "border-destructive/50 bg-destructive/5",
      )}
      data-media-preview={presentation === "video-dock" || undefined}
      data-media-type={previewType}
    >
      {!isError && previewUrl && previewType === "image" ? (
        presentation === "composer" || presentation === "video-dock" ? (
          <Dialog>
            <DialogTrigger
              render={
                <button
                  type="button"
                  className="size-full overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  aria-label={t(
                    presentation === "video-dock"
                      ? `features.mediaUploader.videoDock.preview.${previewType}`
                      : "features.mediaUploader.composer.preview",
                    { index },
                  )}
                />
              }
            >
              <img src={previewUrl} alt="" className="size-full object-cover" />
            </DialogTrigger>
            <DialogContent
              closeLabel={t("common.close")}
              className="w-[calc(100vw-2rem)] max-w-3xl p-3 sm:p-4"
            >
              <DialogTitle className="sr-only">
                {t(
                  presentation === "video-dock"
                    ? `features.mediaUploader.videoDock.preview.${previewType}`
                    : "features.mediaUploader.composer.preview",
                  { index },
                )}
              </DialogTitle>
              <img
                src={previewUrl}
                alt={t(
                  presentation === "video-dock"
                    ? `features.mediaUploader.videoDock.preview.${previewType}`
                    : "features.mediaUploader.composer.preview",
                  { index },
                )}
                className="mx-auto max-h-[75dvh] max-w-full rounded-lg object-contain"
              />
            </DialogContent>
          </Dialog>
        ) : (
          <img
            src={previewUrl}
            alt={t("common.uploaded")}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        )
      ) : null}

      {!isError && previewUrl && previewType === "video" ? (
        <VideoPreviewButton src={previewUrl} />
      ) : null}

      {!isError && previewUrl && previewType === "audio" ? (
        <AudioPreviewButton src={previewUrl} />
      ) : null}

      {isError && (
        <ErrorPreview label={t("common.error")} className="text-destructive" />
      )}

      {!isPreviewLoading && !isError && !previewUrl && (
        <EmptyMediaPreview previewType={previewType} />
      )}

      {isPreviewLoading && !previewUrl && (
        <Skeleton className="h-full w-full animate-pulse overflow-hidden rounded-lg" />
      )}

      {canDelete && (
        <DeleteButton
          onClick={handleDeleteClick}
          label={
            presentation === "video-dock"
              ? t(`features.mediaUploader.videoDock.remove.${previewType}`, {
                  index,
                })
              : presentation === "composer"
                ? t("features.mediaUploader.composer.remove", { index })
                : undefined
          }
        />
      )}
    </div>
  );
};

export const LocalMediaPreviewItem: FC<LocalMediaPreviewItemProps> = ({
  disabled,
  item,
  previewType,
  presentation = "default",
  onDeleteClick,
  onRetry,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const imageUrlRef = useRef<string | null>(null);
  const isUploading = item.status === FileManagerUploadStatus.UPLOADING;
  const isError = item.status === FileManagerUploadStatus.FAILED;
  const canDelete = isError && !!onDeleteClick && !disabled;

  const handleDeleteClick = () => {
    if (!onDeleteClick) return;

    onDeleteClick(item.id ?? item.file.name);
  };

  const revokeImageUrl = useCallback(() => {
    if (!imageUrlRef.current) return;

    URL.revokeObjectURL(imageUrlRef.current);
    imageUrlRef.current = null;
  }, []);

  const setImageElement = useCallback(
    (element: HTMLImageElement | null) => {
      revokeImageUrl();

      if (!element) return;

      const objectUrl = URL.createObjectURL(item.file);

      imageUrlRef.current = objectUrl;
      element.src = objectUrl;
    },
    [item.file, revokeImageUrl],
  );

  return (
    <div
      className={cn(
        "group relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-background",
        presentation === "composer"
          ? "size-20"
          : presentation === "video-dock"
            ? "size-24 rounded-2xl"
            : "size-24",
        isError && "border-destructive/50 bg-destructive/5",
      )}
      data-media-preview={presentation === "video-dock" || undefined}
      data-media-type={previewType}
    >
      {previewType === "image" ? (
        <img
          ref={setImageElement}
          alt={item.file.name}
          className="h-full w-full object-cover transition-transform group-hover:scale-105"
        />
      ) : null}

      {previewType === "video" ? <VideoPreviewButton file={item.file} /> : null}

      {previewType === "audio" ? <AudioPreviewButton file={item.file} /> : null}

      {isUploading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1 bg-night/45 text-night-foreground backdrop-blur-[1px]">
          <LoaderCircleIcon className="h-5 w-5 animate-spin" />
          <span className="text-caption font-medium whitespace-nowrap">
            {t("common.uploading")}
          </span>
        </div>
      )}

      {isError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1 bg-background/85 p-2 text-center backdrop-blur-[1px]">
          <CircleAlertIcon className="h-5 w-5 text-destructive" />
          <span
            className="text-caption whitespace-normal text-destructive"
            title={t(item.errorKey ?? "common.error")}
          >
            {t("common.error")}
          </span>
          {onRetry &&
          !disabled &&
          item.errorKey !== "features.fileManager.errors.unknownUpload" ? (
            <button
              type="button"
              className="text-xs underline"
              onClick={() => void onRetry(item.file)}
            >
              {t("features.fileManager.facts.retry")}
            </button>
          ) : null}
        </div>
      )}

      {canDelete && (
        <DeleteButton onClick={handleDeleteClick} variant="strong" />
      )}
    </div>
  );
};
