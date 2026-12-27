import { CircleAlertIcon, RefreshCwIcon } from "@animateicons/react/lucide";
import type { FC } from "react";

import { Button } from "@perpix/ui/components/button";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { useAppTranslate } from "@/shared/hooks";
import { useInfiniteScroll } from "@/shared/hooks/use-infinite-scroll";
import { cn } from "@/shared/lib/utils";
import { APP_I18_KEYS } from "@/shared/i18n";

import { UserFileCard } from "./user-file-card";
import type { MediaPreviewType } from "../model/types";
import type { UserFileWithUuid } from "../model/media-items";

interface UserFilesSectionProps {
  isError: boolean;
  isFetching: boolean;
  isFetchingMore: boolean;
  isLoading: boolean;
  hasMore: boolean;
  previewType: MediaPreviewType;
  selectedIdsSet: ReadonlySet<string>;
  toggleableIdsSet?: ReadonlySet<string>;
  userFiles: readonly UserFileWithUuid[];
  onFetchMore: () => void;
  onRefresh: () => void;
  onSelect: (fileId: string) => void;
}

export const UserFilesSection: FC<UserFilesSectionProps> = ({
  isError,
  isFetching,
  isFetchingMore,
  isLoading,
  hasMore,
  previewType,
  selectedIdsSet,
  toggleableIdsSet,
  userFiles,
  onFetchMore,
  onRefresh,
  onSelect,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const loadMoreRef = useInfiniteScroll<HTMLDivElement>({
    offset: 240,
    disabled: !hasMore || isError,
    loading: isLoading || isFetchingMore,
    onTrigger: onFetchMore,
  });

  return (
    <div className="flex shrink-0 flex-col gap-2">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <span className="text-footnote font-medium text-muted-foreground">
          {t("features.mediaUploader.userFiles")}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-touch"
          aria-label={t("features.fileManager.details.refresh")}
          disabled={isFetching}
          onClick={onRefresh}
        >
          <RefreshCwIcon
            aria-hidden="true"
            className={cn(isFetching && "motion-safe:animate-spin")}
          />
        </Button>
      </div>

      <div className="rounded-control border">
        {isLoading ? (
          <div
            role="status"
            aria-busy="true"
            aria-label={t("features.mediaUploader.loadingFiles")}
          >
            <UserFilesSkeleton />
          </div>
        ) : (
          <div className="flex flex-col">
            {isError && (
              <div
                role="alert"
                className="flex items-center gap-2 p-3 text-subhead text-destructive"
              >
                <CircleAlertIcon
                  aria-hidden="true"
                  className="size-5 shrink-0"
                />
                <span>
                  {t(
                    userFiles.length
                      ? "features.fileManager.details.refreshFailed"
                      : "features.mediaUploader.loadFailed",
                  )}
                </span>
              </div>
            )}
            {userFiles.length === 0 && !isError ? (
              <div className="flex min-h-40 items-center justify-center p-4 text-center text-subhead text-muted-foreground">
                {t("features.mediaUploader.emptyFiles")}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 md:grid-cols-4">
                {userFiles.map((file) => (
                  <UserFileCard
                    key={file.uuid}
                    file={file}
                    isSelected={selectedIdsSet.has(file.uuid)}
                    isSelectionRemovable={toggleableIdsSet?.has(file.uuid)}
                    previewType={previewType}
                    onSelect={onSelect}
                  />
                ))}
              </div>
            )}
            {(hasMore || isFetchingMore) && !isError && (
              <div
                ref={loadMoreRef}
                className="flex min-h-12 items-center justify-center p-3 text-footnote text-muted-foreground"
              >
                {isFetchingMore ? t("features.mediaUploader.loadingMore") : ""}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const UserFilesSkeleton = () => (
  <div
    aria-hidden="true"
    className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 md:grid-cols-4"
  >
    {Array.from({ length: 8 }).map((_, index) => (
      <div
        key={index}
        data-slot="picker-skeleton-card"
        className="min-w-0 overflow-hidden rounded-control border"
      >
        <Skeleton className="aspect-square w-full rounded-none motion-reduce:animate-none" />
        <div className="space-y-2 p-2">
          <Skeleton className="h-3 w-4/5 animate-none" />
          <Skeleton className="h-2.5 w-2/5 animate-none" />
          <Skeleton className="h-2.5 w-3/5 animate-none" />
        </div>
      </div>
    ))}
  </div>
);
