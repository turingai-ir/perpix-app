import type { FC } from "react";

import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { cn } from "@/shared/lib/utils";

import { ComposerReferenceTray } from "./composer-reference-tray";
import { MediaFilePickerDialog } from "./media-file-picker-dialog";
import { MediaUploadPlaceholder } from "./media-upload-placeholder";
import { LocalMediaPreviewItem, MediaPreviewItem } from "./media-strip-items";
import { useMediaUploader } from "../hooks/use-media-uploader";
import type { MediaUploadStripProps } from "../model/types";

export const MediaUploadStrip: FC<MediaUploadStripProps> = ({
  uploadedItems,
  localItems,
  label,
  showPlaceholder = true,
  accept = "image/jpeg, image/png",
  disabled = false,
  previewType = "image",
  presentation = "default",
  maxItems,
  onFileSelect,
  onUploadedFileSelect,
  onDeleteClick,
  onLocalDeleteClick,
}) => {
  const {
    acceptedContentTypes,
    isFilePickerOpen,
    isUploading,
    openFilePicker,
    selectedIds,
    setFilePickerOpen,
  } = useMediaUploader({
    accept,
    disabled,
    localItems,
    uploadedItems,
  });
  const isCompact =
    presentation === "composer" || presentation === "video-dock";
  const hasCompactItems =
    isCompact && uploadedItems.length + localItems.length > 0;

  return (
    <div
      className={cn(
        "relative min-w-0",
        presentation === "composer" && !hasCompactItems ? "w-auto" : "w-full",
      )}
      data-media-upload
      data-media-upload-presentation={presentation}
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
        presentation={presentation}
        selectedIds={selectedIds}
        maxItems={maxItems}
        onFileSelect={onFileSelect}
        onOpenChange={setFilePickerOpen}
        onUploadedFileSelect={onUploadedFileSelect}
      />
      {hasCompactItems ? (
        <ComposerReferenceTray
          uploadedItems={uploadedItems}
          localItems={localItems}
          disabled={disabled}
          previewType={previewType}
          maxItems={maxItems}
          presentation={presentation}
          label={label}
          onDeleteClick={onDeleteClick}
          onLocalDeleteClick={onLocalDeleteClick}
          onFileSelect={onFileSelect}
          onAdd={openFilePicker}
        />
      ) : (
        <ScrollArea
          className={cn(
            "min-w-0",
            presentation === "composer" ? "w-auto" : "w-full",
          )}
          viewportClassName="overflow-x-auto"
          orientation="horizontal"
        >
          <div className={cn("flex items-center gap-4", "w-max")}>
            {showPlaceholder && (
              <MediaUploadPlaceholder
                disabled={disabled}
                label={label}
                onClick={openFilePicker}
                presentation={presentation}
                previewType={previewType}
              />
            )}

            {localItems.map((item) => (
              <LocalMediaPreviewItem
                key={item.id ?? item.file.name}
                item={item}
                disabled={disabled}
                previewType={previewType}
                onDeleteClick={onLocalDeleteClick}
                onRetry={onFileSelect}
              />
            ))}

            {uploadedItems.map((item) => (
              <MediaPreviewItem
                key={item.id}
                item={item}
                disabled={disabled}
                previewType={previewType}
                onDeleteClick={onDeleteClick}
              />
            ))}
          </div>
        </ScrollArea>
      )}
      {presentation === "default" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute start-0 top-0 bottom-0 z-4 w-4 bg-linear-to-r from-background/80 to-transparent rtl:bg-linear-to-l"
        />
      )}
    </div>
  );
};
