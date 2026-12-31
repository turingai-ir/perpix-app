import type { FC } from "react";
import { Link } from "react-router";
import { CircleCheckIcon, LoaderCircleIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useConnectionStatus } from "../../hooks/use-connection-status";

const STATUS_KEYS = {
  waiting: ["waiting", "waitingHint"],
  connected: ["connected", "connectedHint"],
  timeout: ["timeout", "timeoutHint"],
} as const;

export const ConnectionWatch: FC<{ keyUuid: string; toolLabel: string }> = ({
  keyUuid,
  toolLabel,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { status, retry } = useConnectionStatus(keyUuid);
  const [titleKey, hintKey] = STATUS_KEYS[status];

  return (
    <div
      data-connection-status={status}
      className="flex flex-wrap items-center gap-3 border-t border-border/60 pt-4"
    >
      {status === "waiting" && (
        <LoaderCircleIcon
          aria-hidden="true"
          data-keep-motion
          className="size-5 shrink-0 animate-spin text-muted-foreground"
        />
      )}
      {status === "connected" && (
        <CircleCheckIcon
          aria-hidden="true"
          className="size-5 shrink-0 text-success"
        />
      )}
      <div role="status" className="min-w-0 flex-1">
        <Typography variant="subhead" weight="semibold">
          {t(`pages.developers.connect.${titleKey}`, { tool: toolLabel })}
        </Typography>
        <Typography variant="footnote" tone="muted">
          {t(`pages.developers.connect.${hintKey}`)}
        </Typography>
      </div>
      {status === "timeout" && (
        <Button variant="outline" size="sm" onClick={retry}>
          {t("pages.developers.connect.checkAgain")}
        </Button>
      )}
      {status === "connected" && (
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link to={APP_ROUTES_KEY.developers.usage.path} />}
        >
          {t("pages.developers.connect.seeUsage")}
        </Button>
      )}
    </div>
  );
};
