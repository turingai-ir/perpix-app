import type { FC } from "react";
import { ImageOffIcon, RefreshCwIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Skeleton } from "@perpix/ui/components/skeleton";
import {
  isMissingFilePreview,
  useVisibleFilePreview,
} from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

import type { SupportMessage } from "../model/chat";

const Note: FC<{ text: string }> = ({ text }) => (
  <p className="flex items-center gap-2 text-footnote text-muted-foreground">
    <ImageOffIcon aria-hidden className="size-4" />
    {text}
  </p>
);

const StoredPhoto: FC<{ fileUuid: string }> = ({ fileUuid }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { ref, getFilePreviewState: preview } = useVisibleFilePreview(fileUuid);

  // Photos of the chat are deleted after a week.
  if (isMissingFilePreview(preview.error))
    return <Note text={t("pages.support.photoExpired")} />;

  if (preview.isError && !preview.data)
    return (
      <Button variant="plain" size="sm" onClick={() => void preview.refetch()}>
        <RefreshCwIcon aria-hidden />
        {t("pages.support.photoRetry")}
      </Button>
    );

  return (
    <div ref={ref}>
      {preview.data ? (
        <a href={preview.data.preview_url} target="_blank" rel="noreferrer">
          <img
            src={preview.data.thumbnail_url ?? preview.data.preview_url}
            alt={t("pages.support.photo")}
            className="max-h-72 max-w-full rounded-control object-contain"
          />
        </a>
      ) : (
        <Skeleton className="size-48 max-w-full rounded-control" />
      )}
    </div>
  );
};

export const MessagePhoto: FC<{ message: SupportMessage }> = ({ message }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  if (message.photo_status === "pending")
    return (
      <p className="animate-pulse text-footnote text-muted-foreground motion-reduce:animate-none">
        {t("pages.support.photoPending")}
      </p>
    );
  if (message.photo_status === "failed")
    return <Note text={t("pages.support.photoFailed")} />;

  return message.file_uuid ? (
    <StoredPhoto fileUuid={message.file_uuid} />
  ) : null;
};
