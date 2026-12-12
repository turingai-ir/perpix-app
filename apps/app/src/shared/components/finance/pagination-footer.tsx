import { ChevronLeftIcon, ChevronRightIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatLocalizedNumber } from "@/shared/utils";

type PaginationFooterProps = {
  offset: number;
  itemCount: number;
  hasNext: boolean;
  isFetching?: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function PaginationFooter({
  offset,
  itemCount,
  hasNext,
  isFetching,
  onPrevious,
  onNext,
}: PaginationFooterProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const from = itemCount === 0 ? 0 : offset + 1;
  const to = offset + itemCount;

  return (
    <nav
      className="flex flex-col items-stretch justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center"
      aria-label={t("pages.profile.finance.range", {
        from: formatLocalizedNumber({ value: from }),
        to: formatLocalizedNumber({ value: to }),
      })}
    >
      <div className="text-subhead text-muted-foreground">
        {t("pages.profile.finance.range", {
          from: formatLocalizedNumber({ value: from }),
          to: formatLocalizedNumber({ value: to }),
        })}
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={offset === 0 || isFetching}
          onClick={onPrevious}
        >
          <ChevronRightIcon aria-hidden="true" className="size-4" />
          {t("pages.profile.finance.previous")}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!hasNext || isFetching}
          onClick={onNext}
        >
          {t("pages.profile.finance.next")}
          <ChevronLeftIcon aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </nav>
  );
}
