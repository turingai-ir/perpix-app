import type { FC, ReactNode } from "react";
import { RefreshCwIcon, TriangleAlertIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  onBack?: () => void;
  /** Backend `request_id`, shown so support can find the failed call. */
  trackingCode?: string;
  /** `inline` fits inside one card; `page` fills the content area. */
  layout?: "inline" | "page";
  icon?: ReactNode;
  className?: string;
}

/** Calm, blame-free error surface: what happened, plus one next step. */
export const ErrorState: FC<ErrorStateProps> = ({
  title,
  description,
  onRetry,
  onBack,
  trackingCode,
  layout = "page",
  icon,
  className,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const isPage = layout === "page";

  return (
    <div
      role="alert"
      data-error-state={layout}
      className={cn(
        "flex w-full items-center justify-center",
        isPage ? "min-h-[60dvh] p-inset" : "",
        className,
      )}
    >
      <Card
        variant="flat"
        className="w-full max-w-sm items-center text-center"
        padding={isPage ? "lg" : "default"}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-warning/15 text-warning">
          {icon ?? <TriangleAlertIcon className="size-6" aria-hidden />}
        </span>
        <div className="flex flex-col gap-1">
          <Typography variant="headline" weight="semibold">
            {title ?? t("components.custom.errorState.title")}
          </Typography>
          <Typography variant="subhead" tone="muted">
            {description ?? t("components.custom.errorState.description")}
          </Typography>
        </div>
        {onRetry || onBack ? (
          <div className="flex w-full flex-col gap-2">
            {onRetry ? (
              <Button variant={isPage ? "tinted" : "glass"} onClick={onRetry}>
                <RefreshCwIcon aria-hidden />
                {t("components.custom.errorState.retry")}
              </Button>
            ) : null}
            {onBack ? (
              <Button variant="ghost" onClick={onBack}>
                {t("components.custom.errorState.back")}
              </Button>
            ) : null}
          </div>
        ) : null}
        {trackingCode ? (
          <Typography variant="caption" tone="muted" numeric>
            {t("components.custom.errorState.trackingCode")}: {trackingCode}
          </Typography>
        ) : null}
      </Card>
    </div>
  );
};
