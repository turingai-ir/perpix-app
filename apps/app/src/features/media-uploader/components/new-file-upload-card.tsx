import {
  ClipboardPasteIcon,
  LoaderCircleIcon,
  UploadIcon,
} from "@animateicons/react/lucide";
import type { ChangeEventHandler, FC } from "react";

import { Button, buttonVariants } from "@perpix/ui/components/button";
import { cn } from "@/shared/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

interface NewFileUploadCardProps {
  accept: string;
  disabled: boolean;
  inputId: string;
  isUploading: boolean;
  onFileChange: ChangeEventHandler<HTMLInputElement>;
  onPasteClick?: () => void;
}

export const NewFileUploadCard: FC<NewFileUploadCardProps> = ({
  accept,
  disabled,
  inputId,
  isUploading,
  onFileChange,
  onPasteClick,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-control border bg-muted/40 p-3">
      <div className="min-w-0">
        <div className="text-subhead font-medium text-foreground">
          {t("features.mediaUploader.newFile.title")}
        </div>
        <div className="mt-1 text-caption text-muted-foreground">
          {t("features.mediaUploader.newFile.description")}
          {onPasteClick && (
            <span className="ms-1">
              {t("features.mediaUploader.newFile.pasteHint")}
            </span>
          )}
        </div>
      </div>
      <input
        id={inputId}
        type="file"
        className="hidden"
        accept={accept}
        multiple={false}
        disabled={disabled || isUploading}
        onChange={onFileChange}
      />
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {onPasteClick && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || isUploading}
            onClick={onPasteClick}
          >
            <ClipboardPasteIcon />
            {t("features.mediaUploader.newFile.paste")}
          </Button>
        )}
        <label
          htmlFor={inputId}
          aria-disabled={disabled || isUploading}
          className={cn(
            buttonVariants({ size: "sm" }),
            "cursor-pointer",
            (disabled || isUploading) && "pointer-events-none opacity-50",
          )}
        >
          {isUploading ? (
            <LoaderCircleIcon
              aria-hidden="true"
              className="motion-safe:animate-spin"
            />
          ) : (
            <UploadIcon />
          )}
          {isUploading
            ? t("common.uploading")
            : t("features.mediaUploader.actions.upload")}
        </label>
      </div>
    </div>
  );
};
