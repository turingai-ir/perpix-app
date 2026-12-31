import type { FC, PropsWithChildren } from "react";

import { RefreshCwIcon, TriangleAlertIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { EmptyState } from "@perpix/ui/components/empty-state";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

interface Props {
  onRetry?: () => void;
}

const ErrorSection: FC<PropsWithChildren<Props>> = ({ children, onRetry }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <EmptyState
      size="sm"
      role="alert"
      icon={<TriangleAlertIcon />}
      tone="destructive"
      title={t("components.custom.errorSection.description")}
      action={
        onRetry || children ? (
          <>
            {onRetry ? (
              <Button variant="glass" onClick={onRetry}>
                <RefreshCwIcon aria-hidden="true" />
                {t("components.custom.errorSection.retry")}
              </Button>
            ) : null}
            {children}
          </>
        ) : undefined
      }
    />
  );
};

export default ErrorSection;
