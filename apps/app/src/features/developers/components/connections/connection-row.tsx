import type { FC } from "react";
import { ChevronLeftIcon } from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Progress } from "@perpix/ui/components/progress";
import { Typography } from "@perpix/ui/components/typography";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { ApiKeyItem } from "../../hooks/use-api-keys";
import { useMoney } from "../../hooks/use-money";
import {
  type ConnectionState,
  connectionState,
  mainLimit,
  timeAgo,
} from "../../model/connection";

const STATE_BADGES = {
  capped: "destructive",
  expiring: "warning",
  unused: "outline",
  active: "success",
  idle: "outline",
} as const satisfies Record<ConnectionState, string>;

export const ConnectionStateBadge: FC<{ state: ConnectionState }> = ({
  state,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <Badge variant={STATE_BADGES[state]} size="sm" className="shrink-0">
      {t(`pages.developers.connections.states.${state}`)}
    </Badge>
  );
};

export const ConnectionRow: FC<{
  connection: ApiKeyItem;
  now: number;
  onOpen: () => void;
}> = ({ connection, now, onOpen }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const money = useMoney();
  const state = connectionState(connection, now);
  const { period, spent, limit } = mainLimit(connection);
  const spending = t(`pages.developers.connections.${period}Spent`, {
    amount: money.formatPrimary(spent),
  });

  return (
    <button
      type="button"
      data-api-key={connection.uuid}
      data-connection-state={state}
      onClick={onOpen}
      {...iconAnimationProps()}
      className="flex w-full pressable items-center gap-3 rounded-card glass-flat p-inset text-start focus-ring transition-colors hover-capable:hover:border-primary/40"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="flex items-center justify-between gap-2">
          <Typography
            variant="headline"
            weight="semibold"
            truncate
            render={<span />}
          >
            {connection.name}
          </Typography>
          <ConnectionStateBadge state={state} />
        </span>
        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-footnote text-muted-foreground">
          <span className="tabular-nums">
            {spending}
            {limit !== null &&
              ` ${t("pages.developers.connections.ofLimit", { amount: money.formatPrimary(limit) })}`}
          </span>
          {connection.last_used_at && (
            <span>{timeAgo(connection.last_used_at, now, i18n.language)}</span>
          )}
        </span>
        {limit !== null && spent !== null && (
          <Progress
            aria-label={spending}
            size="sm"
            variant={state === "capped" ? "destructive" : "tinted"}
            max={limit}
            value={Math.min(spent, limit)}
          />
        )}
      </span>
      <ChevronLeftIcon
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground ltr:rotate-180"
      />
    </button>
  );
};
