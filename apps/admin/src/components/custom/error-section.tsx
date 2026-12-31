import type { FC, PropsWithChildren } from "react";

import { TriangleAlertIcon } from "@animateicons/react/lucide";
import { EmptyState } from "@perpix/ui/components/empty-state";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/hooks";
import { APP_I18_KEYS } from "@/services/i18";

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
        <>
          {onRetry ? (
            <Button variant="outline" onClick={onRetry}>
              {t("components.custom.errorSection.retry")}
            </Button>
          ) : null}
          {children}
        </>
      }
    />
  );
};

export default ErrorSection;
