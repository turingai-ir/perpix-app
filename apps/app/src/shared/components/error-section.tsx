import type { FC, PropsWithChildren } from "react";

import { Typography } from "@perpix/ui/components/typography";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

interface Props {
  onRetry?: () => void;
}

const ErrorSection: FC<PropsWithChildren<Props>> = ({ children, onRetry }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <div className="flex flex-col gap-4">
      <Typography variant="subhead" tone="muted">
        {t("components.custom.errorSection.description")}
      </Typography>
      {onRetry ? (
        <Button variant="brand" onClick={onRetry}>
          {t("components.custom.errorSection.retry")}
        </Button>
      ) : null}
      {children}
    </div>
  );
};

export default ErrorSection;
