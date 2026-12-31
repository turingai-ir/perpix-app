import {
  FileIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
} from "@animateicons/react/lucide";
import { Link } from "react-router";

import { Button, buttonVariants } from "@perpix/ui/components/button";
import { EmptyState } from "@perpix/ui/components/empty-state";
import { useAppTranslate } from "@/shared/hooks";

const KEY = "pages.generation.mediaUnavailable";

interface Props {
  compact?: boolean;
  isRefreshing?: boolean;
  kind: "missing" | "temporary";
  onAction?: () => void;
  actionLabel?: string;
  actionTo?: string;
  onRetry?: () => void;
  showRetentionInfo?: boolean;
}

export function MediaUnavailableState({
  compact = false,
  isRefreshing = false,
  kind,
  onAction,
  actionLabel,
  actionTo,
  onRetry,
  showRetentionInfo = false,
}: Props) {
  const { t } = useAppTranslate();
  const missing = kind === "missing";
  const role = missing ? "status" : "alert";

  if (compact) {
    const title = t(
      `${KEY}.${missing ? "compactTitle" : "compactTemporaryTitle"}`,
    );
    return (
      <div
        role={role}
        className="flex h-full w-full flex-col items-center justify-center gap-1 text-center text-caption"
      >
        {!missing && onRetry ? (
          <Button
            type="button"
            variant="plain"
            size="icon-sm"
            aria-label={t(`${KEY}.retry`)}
            disabled={isRefreshing}
            onClick={onRetry}
          >
            <RefreshCwIcon aria-hidden="true" />
          </Button>
        ) : (
          <FileIcon aria-hidden="true" className="size-5" />
        )}
        {title}
      </div>
    );
  }

  let descriptionKey = "temporaryDescription";
  if (missing) {
    descriptionKey = showRetentionInfo
      ? "retentionDescription"
      : "missingDescription";
  }
  const getAction = () => {
    if (!missing) {
      return onRetry ? (
        <Button
          type="button"
          variant="outline"
          loading={isRefreshing}
          onClick={onRetry}
        >
          <RefreshCwIcon aria-hidden="true" />
          {t(`${KEY}.retry`)}
        </Button>
      ) : null;
    }
    if (onAction && actionLabel) {
      return (
        <Button type="button" variant="tinted" onClick={onAction}>
          {actionLabel}
        </Button>
      );
    }
    return actionTo && actionLabel ? (
      <Link to={actionTo} className={buttonVariants({ variant: "tinted" })}>
        {actionLabel}
      </Link>
    ) : null;
  };

  return (
    <EmptyState
      role={role}
      tone={missing ? "default" : "destructive"}
      icon={
        missing ? (
          <FileIcon aria-hidden="true" />
        ) : (
          <TriangleAlertIcon aria-hidden="true" />
        )
      }
      title={t(`${KEY}.${missing ? "missingTitle" : "temporaryTitle"}`)}
      description={t(`${KEY}.${descriptionKey}`)}
      action={getAction()}
    />
  );
}
