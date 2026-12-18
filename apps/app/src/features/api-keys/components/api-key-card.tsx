import type { FC } from "react";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Progress } from "@perpix/ui/components/progress";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount } from "@/shared/utils/number";
import type { ApiKeyItem } from "../hooks/use-api-keys";

function Spend({
  label,
  spent,
  limit,
}: {
  label: string;
  spent: number | null;
  limit?: number | null;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <div className="flex flex-col gap-1">
      <Typography variant="footnote" tone="muted">
        {label}
      </Typography>
      <Typography variant="subhead">
        {spent === null ? "—" : formatTokenAmount(spent)}
        {" / "}
        {limit
          ? formatTokenAmount(limit)
          : t("pages.profile.apiKeys.unlimited")}
      </Typography>
      {limit && spent !== null ? (
        <Progress
          aria-label={label}
          size="sm"
          max={limit}
          value={Math.min(spent, limit)}
        />
      ) : null}
    </div>
  );
}

export const ApiKeyCard: FC<{
  apiKey: ApiKeyItem;
  onRevoke: (apiKey: ApiKeyItem) => void;
}> = ({ apiKey, onRevoke }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const expires = new Intl.DateTimeFormat(i18n.language).format(
    new Date(apiKey.expires_at),
  );

  return (
    <Card
      padding="sm"
      className="flex flex-col gap-3"
      data-api-key={apiKey.uuid}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <Typography variant="headline" className="break-words">
            {apiKey.name}
          </Typography>
          <Typography variant="footnote" tone="muted">
            {t("pages.profile.apiKeys.expires", { date: expires })}
          </Typography>
        </div>
        <Button variant="ghost" size="sm" onClick={() => onRevoke(apiKey)}>
          {t("pages.profile.apiKeys.revoke")}
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Spend
          label={t("pages.profile.apiKeys.today")}
          spent={apiKey.today}
          limit={apiKey.daily_limit_usdmicro}
        />
        <Spend
          label={t("pages.profile.apiKeys.month")}
          spent={apiKey.month}
          limit={apiKey.monthly_limit_usdmicro}
        />
      </div>
    </Card>
  );
};
