import { useState } from "react";
import {
  ChevronDownIcon,
  LoaderCircleIcon,
  RotateCcwIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import { useSidebarHistory } from "../../hooks/use-sidebar-history";

import ErrorSection from "@/shared/components/error-section";
import LoadingSection from "@/shared/components/loading-section";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatLocalizedNumber } from "@/shared/utils";
import { AI_TASKS_PAGE_SIZE } from "@/features/generation";
import HistoryItem from "./history-item";
import { IconTile } from "./sidebar-parts";
import { Button } from "@perpix/ui/components/button";

export default function AppLayoutSidebarHistory() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [animateEntry, setAnimateEntry] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const { aiTasksListStatus, historyItems, taskType } = useSidebarHistory();
  const {
    hasNextPage,
    isLoading,
    isFetchingNextPage,
    isFetchNextPageError,
    isError,
    fetchNextPage,
  } = aiTasksListStatus;
  const hasItems = historyItems.length > 0;
  const visibleItems = expanded ? historyItems : historyItems.slice(0, 5);
  const amount = formatLocalizedNumber({ value: AI_TASKS_PAGE_SIZE });
  const total = formatLocalizedNumber({ value: historyItems.length });
  let buttonLabel = t("pages.app.layout.sidebar.history.loadMore", { amount });
  let ButtonIcon = ChevronDownIcon;
  if (isFetchingNextPage) {
    buttonLabel = t("pages.app.layout.sidebar.history.loading");
    ButtonIcon = LoaderCircleIcon;
  } else if (isFetchNextPageError) {
    buttonLabel = t("pages.app.layout.sidebar.history.retry");
    ButtonIcon = RotateCcwIcon;
  }
  if (!taskType) return null;

  return (
    <section className="relative" aria-labelledby="sidebar-history-heading">
      <header className="sticky top-0 z-1 flex items-center justify-between bg-sidebar/60 px-2 py-1.5">
        <h2
          id="sidebar-history-heading"
          className="flex items-center gap-2 text-footnote font-semibold text-muted-foreground"
        >
          <SparklesIcon
            aria-hidden="true"
            className="size-3.5 text-primary drop-shadow-[0_0_0.4rem_var(--primary)]"
          />
          {t("pages.app.layout.sidebar.history.title")}
        </h2>
        <span
          className="min-w-6 rounded-full bg-foreground/8 px-1.5 text-center text-caption text-muted-foreground"
          aria-hidden="true"
        >
          {total}
        </span>
      </header>
      <ul
        id="sidebar-history-list"
        className="group/list m-0 flex min-w-0 list-none flex-col gap-1 p-0"
        data-entry-motion={animateEntry}
        aria-busy={isLoading || isFetchingNextPage}
      >
        {visibleItems.map((item) => (
          <HistoryItem
            key={item.uuid}
            item={item}
            message={item.messages?.[0]?.message}
          />
        ))}
      </ul>
      {!expanded && historyItems.length > 5 && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-1 w-full text-caption text-muted-foreground"
          onClick={() => setExpanded(true)}
        >
          مشاهده همه ({historyItems.length})
        </Button>
      )}
      {isLoading && <LoadingSection variant="list" />}
      {!isLoading && !isError && !hasItems && (
        <p className="px-2 py-3 text-center text-footnote leading-loose text-muted-foreground">
          {t("pages.app.layout.sidebar.history.empty")}
        </p>
      )}
      {isError && !hasItems && (
        <ErrorSection
          onRetry={() => {
            void aiTasksListStatus.refetch();
          }}
        />
      )}
      {hasItems && (hasNextPage || isFetchNextPageError) && (
        <div className="mt-2 border-t border-foreground/8 pt-2">
          {isFetchNextPageError && (
            <p
              role="alert"
              className="mb-2 text-footnote leading-relaxed text-destructive"
            >
              {t("pages.app.layout.sidebar.history.loadError")}
            </p>
          )}
          <Button
            type="button"
            variant="subtle"
            size="default"
            className="w-full gap-2.5 text-footnote font-semibold aria-disabled:cursor-wait aria-disabled:opacity-65"
            aria-controls="sidebar-history-list"
            aria-disabled={isFetchingNextPage}
            onClick={(event) => {
              setAnimateEntry(event.detail > 0);
              // Asking for more must show it, not fold it behind "show all".
              setExpanded(true);
              if (!isFetchingNextPage) void fetchNextPage();
            }}
          >
            <IconTile className="size-6 rounded-full border-0 bg-primary/10 text-primary">
              <ButtonIcon
                aria-hidden="true"
                className={
                  isFetchingNextPage
                    ? "animate-spin motion-reduce:animate-none"
                    : undefined
                }
              />
            </IconTile>
            <span>{buttonLabel}</span>
          </Button>
        </div>
      )}
      <p className="sr-only" role="status">
        {!isLoading && t("pages.app.layout.sidebar.history.shown", { total })}
      </p>
    </section>
  );
}
