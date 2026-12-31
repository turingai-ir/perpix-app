import { useEffect, useEffectEvent, useMemo, useRef, type FC } from "react";
import { toast } from "@perpix/ui/components/toast";

import { useFileManager, useFilesPreviews } from "@/features/file-manager";
import {
  appendMediaId,
  getClipboardImage,
  hasReachedMediaMaxItems,
  hasUploadingLocalItem,
  MediaUploadStrip,
  normalizeMediaIds,
  removeMediaId,
  toLocalMediaItems,
  toClipboardImageFile,
  toUploadedMediaItems,
} from "@/features/media-uploader";
import { useAppTranslate } from "@/shared/hooks";
import type { JsonSchemaProperty } from "@/features/dynamic-config/hooks/use-dynamic-config-form.ts";
import { HttpStatus } from "@/shared/utils";
import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";

import {
  getAcceptList,
  getPreviewType,
  isListFileField,
  type MediaPreviewType,
} from "./media";
import type { DynamicConfigForm } from "../../model/field-types";
import { useFileLimitGuard } from "./use-file-limit-guard";

export const DynamicConfigFileField: FC<{
  disabled?: boolean;
  dynamicForm: DynamicConfigForm;
  fieldName: string;
  hint?: string;
  label: string;
  onValueChange?: (value: string | string[] | undefined) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  maxItemsOverride?: number;
  property?: JsonSchemaProperty;
  /** Inside the composer the field is only its files; the label is for screen readers. */
  compact?: boolean;
  /** Puts the name of the field on its empty button, for when there are several. */
  namesTrigger?: boolean;
  /** Follows that name, such as "required". */
  triggerNote?: string;
  requestId?: string;
  pasteFromParentForm?: boolean;
}> = ({
  disabled = false,
  dynamicForm,
  fieldName,
  hint,
  label,
  onValueChange,
  onUploadingChange,
  maxItemsOverride,
  property,
  compact = false,
  namesTrigger = false,
  triggerNote,
  requestId = "dynamic_config",
  pasteFromParentForm = false,
}) => {
  const { t } = useAppTranslate();
  const containerRef = useRef<HTMLDivElement>(null);
  const acceptList = useMemo(() => getAcceptList(property), [property]);
  const previewType = getPreviewType(acceptList);
  const isList = isListFileField(property);
  const maxItems = isList
    ? getMaxItems(property?.maxItems, maxItemsOverride)
    : 1;
  const { pendingUploads, removePendingUpload, requestUpload } = useFileManager(
    `${requestId}_${fieldName.replace(/\./g, "_")}`,
    {
      allowedFileTypes: [...acceptList],
    },
  );

  const selectedFileIds = normalizeMediaIds(dynamicForm.watch(fieldName));
  const { getFilesPreviewsState: previews } = useFilesPreviews(selectedFileIds);
  const localItems = toLocalMediaItems(pendingUploads.values());
  const isUploading = hasUploadingLocalItem(localItems);
  const hasReachedMaxItems = hasReachedMediaMaxItems(
    selectedFileIds,
    localItems,
    maxItems,
  );

  useEffect(() => {
    onUploadingChange?.(isUploading || previews.isPending);
  }, [isUploading, previews.isPending, onUploadingChange]);
  // Unmounting mid-upload (e.g. switching to a model without references)
  // must not leave the composer's submit disabled forever.
  const reportUploadIdle = useEffectEvent(() => onUploadingChange?.(false));
  useEffect(() => () => reportUploadIdle(), []);

  const setFileValue = (value: string | string[] | undefined) => {
    const isEmpty = normalizeMediaIds(value).length === 0;
    // Taking a file away is not a mistake; whether one is missing is only said on submit.
    dynamicForm.setValue(fieldName, value, {
      shouldDirty: true,
      shouldValidate: !isEmpty,
    });
    if (isEmpty) dynamicForm.clearErrors(fieldName);
    onValueChange?.(value);
  };

  const { acceptsLocalFile } = useFileLimitGuard({
    property,
    selectedFileIds,
    removeFile: (fileId) =>
      setFileValue(
        isList
          ? removeMediaId(
              normalizeMediaIds(dynamicForm.getValues(fieldName)),
              fileId,
            )
          : undefined,
      ),
  });

  const discardMissingFiles = useEffectEvent(
    (missingIds: readonly string[]) => {
      const current = normalizeMediaIds(dynamicForm.getValues(fieldName));
      const remaining = current.filter((id) => !missingIds.includes(id));
      if (remaining.length === current.length) return;

      setFileValue(isList ? remaining : remaining[0]);
      toast.info(t("features.mediaUploader.missingReferencesRemoved"));
    },
  );

  useEffect(() => {
    if (previews.missingFileIds.length) {
      discardMissingFiles(previews.missingFileIds);
    }
  }, [previews.missingFileIds]);

  const handleDelete = (fileId: string) => {
    if (disabled) return;

    if (!isList) {
      setFileValue(undefined);
      return;
    }

    setFileValue(removeMediaId(selectedFileIds, fileId));
  };

  const handleLocalDelete = (fileName: string) => {
    if (!disabled) removePendingUpload(fileName);
  };

  const handleUploadedFileSelect = (fileId: string) => {
    if (disabled) {
      return;
    }

    const nextSelectedFileIds = normalizeMediaIds(
      dynamicForm.getValues(fieldName),
    );

    if (!isList) {
      setFileValue(fileId);
      return;
    }

    const selectedWithNewFile = appendMediaId(
      nextSelectedFileIds,
      fileId,
      maxItems,
    );

    if (!selectedWithNewFile) return;

    setFileValue(selectedWithNewFile);
  };

  const handleFileSelect = async (file: File, selectAfterUpload = true) => {
    if (disabled || hasReachedMaxItems) return;

    try {
      if (!(await acceptsLocalFile(file))) return;
      const uploadedFileId = await requestUpload(file);

      if (!uploadedFileId) return;
      if (!selectAfterUpload) return uploadedFileId;

      if (!isList) {
        setFileValue(uploadedFileId);
        return uploadedFileId;
      }

      const nextSelectedFileIds = normalizeMediaIds(
        dynamicForm.getValues(fieldName),
      );
      const selectedWithUploadedFile = appendMediaId(
        nextSelectedFileIds,
        uploadedFileId,
        maxItems,
      );

      if (!selectedWithUploadedFile) return;

      setFileValue(selectedWithUploadedFile);

      return uploadedFileId;
    } catch (error) {
      if (
        error instanceof FetchHttpError &&
        error.response.status === HttpStatus.FORBIDDEN
      ) {
        return;
      }

      const errorMessage =
        error instanceof Error ? error.message : String(error || "");

      toast.error(errorMessage || t("common.errorOnUploading"));
    }
  };

  const handlePastedImage = useEffectEvent(async (image: File) => {
    if (disabled || hasReachedMaxItems) return;

    try {
      const file = await toClipboardImageFile(image, acceptList);
      if (!file) {
        toast.error(t("common.validationErrors.invalidFileFormat"));
        return;
      }
      await handleFileSelect(file);
    } catch {
      toast.error(t("common.validationErrors.imageDimensionsUnreadable"));
    }
  });

  useEffect(() => {
    if (!pasteFromParentForm || previewType !== "image") return;

    const form = containerRef.current?.closest("form");
    if (!form) return;

    const handlePaste = (event: ClipboardEvent) => {
      if (!event.clipboardData) return;
      const image = getClipboardImage(event.clipboardData);
      if (!image) return;

      event.preventDefault();
      void handlePastedImage(image);
    };

    form.addEventListener("paste", handlePaste);
    return () => form.removeEventListener("paste", handlePaste);
  }, [pasteFromParentForm, previewType]);

  return (
    <div
      ref={containerRef}
      className={
        compact
          ? "flex min-w-0 flex-col"
          : "flex w-full min-w-0 flex-col gap-group"
      }
    >
      <span
        className={
          compact ? "sr-only" : "text-footnote font-medium text-foreground"
        }
      >
        {label}
      </span>
      {hint ? (
        <p className="text-caption text-muted-foreground">{hint}</p>
      ) : null}
      <MediaUploadStrip
        uploadedItems={toUploadedMediaItems(selectedFileIds)}
        localItems={localItems}
        disabled={disabled}
        onDeleteClick={handleDelete}
        onLocalDeleteClick={handleLocalDelete}
        onFileSelect={(file) => handleFileSelect(file, !compact)}
        onRetryFile={(file) => void handleFileSelect(file)}
        onUploadedFileSelect={handleUploadedFileSelect}
        showPlaceholder={!hasReachedMaxItems}
        label={getUploadLabel(previewType, t)}
        fieldLabel={namesTrigger ? label : undefined}
        fieldNote={triggerNote}
        accept={acceptList.join(", ")}
        previewType={previewType}
        maxItems={maxItems}
      />
    </div>
  );
};

function getMaxItems(schemaMaxItems?: number, maxItemsOverride?: number) {
  if (maxItemsOverride === undefined) return schemaMaxItems;
  if (schemaMaxItems === undefined) return maxItemsOverride;

  return Math.min(schemaMaxItems, maxItemsOverride);
}

function getUploadLabel(
  previewType: MediaPreviewType,
  t: ReturnType<typeof useAppTranslate>["t"],
) {
  if (previewType === "video") return t("common.addVideo");
  if (previewType === "audio") return t("common.addAudio");

  return t("common.addImage");
}
