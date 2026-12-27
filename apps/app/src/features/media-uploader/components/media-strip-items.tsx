import {
  AudioLinesIcon,
  CircleAlertIcon,
  ImageIcon,
  VideoIcon,
} from "@animateicons/react/lucide";
import { useCallback, useRef, type FC } from "react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@perpix/ui/components/dialog";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { UploadItem } from "@perpix/ui/components/upload-tile";
import {
  FileManagerUploadStatus,
  useFilePreview,
} from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";

import { MediaPlayButton } from "./media-play-button";
import type {
  LocalMediaItem,
  MediaPreviewType,
  UploadedMediaItem,
} from "../model/types";

const EMPTY_ICONS = {
  image: ImageIcon,
  video: VideoIcon,
  audio: AudioLinesIcon,
};

/** Its link could not be loaded again: the file itself did not fail, so there is nothing to retry here. */
function PreviewFallback({
  failed,
  type,
}: {
  failed: boolean;
  type: MediaPreviewType;
}) {
  const { t } = useAppTranslate();
  const Icon = failed ? CircleAlertIcon : EMPTY_ICONS[type];
  return (
    <span
      className="grid size-full place-items-center text-muted-foreground"
      title={failed ? t("common.error") : undefined}
    >
      <Icon aria-hidden="true" className="size-6" />
      {failed ? <span className="sr-only">{t("common.error")}</span> : null}
    </span>
  );
}

function ImagePreview({ src, label }: { src: string; label: string }) {
  const { t } = useAppTranslate();
  return (
    <Dialog>
      <DialogTrigger
        render={
          <button
            type="button"
            className="size-full overflow-hidden rounded-control focus-ring outline-none"
            aria-label={label}
          />
        }
      >
        <img src={src} alt="" />
      </DialogTrigger>
      <DialogContent closeLabel={t("common.close")} size="lg">
        <DialogTitle className="sr-only">{label}</DialogTitle>
        <img
          src={src}
          alt={label}
          className="mx-auto max-h-[75dvh] max-w-full rounded-control object-contain"
        />
      </DialogContent>
    </Dialog>
  );
}

export const MediaPreviewItem: FC<{
  disabled: boolean;
  item: UploadedMediaItem;
  onDeleteClick?: (id: string) => void;
  previewType: MediaPreviewType;
  index: number;
}> = ({ disabled, item, previewType, index, onDeleteClick }) => {
  const { t } = useAppTranslate();
  const { getFilePreviewState: preview } = useFilePreview(item.id);
  const src = preview.isError ? undefined : preview.data?.preview_url;

  let content = <PreviewFallback failed={preview.isError} type={previewType} />;
  if (src && previewType === "image") {
    content = (
      <ImagePreview
        src={src}
        label={t("features.mediaUploader.preview.image", { index })}
      />
    );
  } else if (src) {
    content = (
      <MediaPlayButton
        kind={previewType === "audio" ? "audio" : "video"}
        src={src}
      />
    );
  } else if (preview.isPending) {
    content = <Skeleton className="size-full rounded-none" />;
  }

  return (
    <UploadItem
      data-media-type={previewType}
      onRemove={
        onDeleteClick && !disabled ? () => onDeleteClick(item.id) : undefined
      }
      removeLabel={t(`features.mediaUploader.remove.${previewType}`, { index })}
    >
      {content}
    </UploadItem>
  );
};

export const LocalMediaPreviewItem: FC<{
  disabled: boolean;
  item: LocalMediaItem;
  onDeleteClick?: (fileName: string) => void;
  onRetry?: (file: File) => void;
  previewType: MediaPreviewType;
}> = ({ disabled, item, previewType, onDeleteClick, onRetry }) => {
  const { t } = useAppTranslate();
  const imageUrlRef = useRef<string | null>(null);
  const isError = item.status === FileManagerUploadStatus.FAILED;
  const isUploading = item.status === FileManagerUploadStatus.UPLOADING;

  const setImageElement = useCallback(
    (element: HTMLImageElement | null) => {
      if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
      imageUrlRef.current = element ? URL.createObjectURL(item.file) : null;
      if (element && imageUrlRef.current) element.src = imageUrlRef.current;
    },
    [item.file],
  );
  let status: "ready" | "uploading" | "error" = "ready";
  if (isUploading) status = "uploading";
  if (isError) status = "error";
  // An upload whose fate is unknown may have gone through; sending it again could duplicate it.
  const canRetry =
    item.errorKey !== "features.fileManager.errors.unknownUpload";

  return (
    <UploadItem
      data-media-type={previewType}
      status={status}
      statusLabel={isError ? t("common.error") : t("common.uploading")}
      title={isError ? t(item.errorKey ?? "common.error") : undefined}
      disabled={disabled}
      onRetry={onRetry && canRetry ? () => onRetry(item.file) : undefined}
      retryLabel={t("features.fileManager.facts.retry")}
      onRemove={
        isError && onDeleteClick && !disabled
          ? () => onDeleteClick(item.id ?? item.file.name)
          : undefined
      }
      removeLabel={t("features.mediaUploader.actions.remove")}
    >
      {previewType === "image" ? (
        <img ref={setImageElement} alt={item.file.name} />
      ) : (
        <MediaPlayButton
          kind={previewType === "audio" ? "audio" : "video"}
          file={item.file}
        />
      )}
    </UploadItem>
  );
};
