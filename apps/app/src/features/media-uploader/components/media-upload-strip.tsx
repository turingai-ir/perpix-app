import {
  AudioLinesIcon,
  ImagePlusIcon,
  VideoIcon,
} from "@animateicons/react/lucide";
import type { FC } from "react";

import { Button } from "@perpix/ui/components/button";
import { UploadTile } from "@perpix/ui/components/upload-tile";
import { cn } from "@perpix/ui/lib/utils";
import { FileManagerUploadStatus } from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";

import { MediaFilePickerDialog } from "./media-file-picker-dialog";
import { LocalMediaPreviewItem, MediaPreviewItem } from "./media-strip-items";
import { useMediaUploader } from "../hooks/use-media-uploader";
import type { MediaUploadStripProps } from "../model/types";

const ADD_ICONS = {
  image: ImagePlusIcon,
  video: VideoIcon,
  audio: AudioLinesIcon,
};

/** The files of one field, with the way to add another. Empty, it is a single button. */
export const MediaUploadStrip: FC<MediaUploadStripProps> = ({
  uploadedItems,
  localItems,
  label = "",
  fieldLabel,
  fieldNote,
  showPlaceholder = true,
  accept = "image/jpeg, image/png",
  disabled = false,
  previewType = "image",
  maxItems,
  onFileSelect,
  onRetryFile,
  onUploadedFileSelect,
  onDeleteClick,
  onLocalDeleteClick,
}) => {
  const { t } = useAppTranslate();
  const {
    acceptedContentTypes,
    isFilePickerOpen,
    isUploading,
    openFilePicker,
    selectedIds,
    setFilePickerOpen,
  } = useMediaUploader({ accept, disabled, localItems, uploadedItems });
  const isEmpty = uploadedItems.length + localItems.length === 0;
  const uploadingCount = localItems.filter(
    ({ status }) => status === FileManagerUploadStatus.UPLOADING,
  ).length;
  const AddIcon = ADD_ICONS[previewType];

  return (
    <div
      className={cn("min-w-0", !isEmpty && "w-full")}
      data-media-upload
      data-media-type={previewType}
    >
      <MediaFilePickerDialog
        accept={accept}
        acceptedContentTypes={acceptedContentTypes}
        disabled={disabled}
        isOpen={isFilePickerOpen}
        isUploading={isUploading}
        label={label}
        localItems={localItems}
        previewType={previewType}
        selectedIds={selectedIds}
        maxItems={maxItems}
        onFileSelect={onFileSelect}
        onOpenChange={setFilePickerOpen}
        onUploadedFileSelect={onUploadedFileSelect}
      />
      {isEmpty ? (
        <Button
          type="button"
          variant="outline"
          className="text-subhead font-medium"
          disabled={disabled || !showPlaceholder}
          data-media-upload-trigger
          aria-label={
            fieldLabel
              ? [`${label}: ${fieldLabel}`, fieldNote].filter(Boolean).join(" ")
              : undefined
          }
          onClick={openFilePicker}
        >
          <AddIcon aria-hidden="true" />
          {fieldLabel ?? label}
          {fieldLabel && fieldNote ? (
            <span className="text-footnote text-primary">{fieldNote}</span>
          ) : null}
        </Button>
      ) : (
        <div className="flex w-full [scrollbar-width:none] items-center gap-group overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden">
          <div
            className="flex gap-group"
            role="list"
            aria-label={t(`features.mediaUploader.selected.${previewType}`)}
          >
            {localItems.map((item) => (
              <div role="listitem" key={item.id ?? item.file.name}>
                <LocalMediaPreviewItem
                  item={item}
                  disabled={disabled}
                  previewType={previewType}
                  onDeleteClick={onLocalDeleteClick}
                  onRetry={onRetryFile}
                />
              </div>
            ))}
            {uploadedItems.map((item, index) => (
              <div role="listitem" key={item.id}>
                <MediaPreviewItem
                  item={item}
                  index={index + 1}
                  disabled={disabled}
                  previewType={previewType}
                  onDeleteClick={onDeleteClick}
                />
              </div>
            ))}
          </div>
          {showPlaceholder ? (
            <UploadTile
              label={label}
              icon={<AddIcon aria-hidden="true" />}
              disabled={disabled}
              data-media-upload-trigger
              onClick={openFilePicker}
            />
          ) : null}
          {maxItems !== undefined && maxItems > 1 ? (
            <span
              className="shrink-0 text-caption text-muted-foreground tabular-nums"
              aria-live="polite"
            >
              {t("features.mediaUploader.composer.count", {
                count: uploadedItems.length + uploadingCount,
                max: maxItems,
              })}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
};
