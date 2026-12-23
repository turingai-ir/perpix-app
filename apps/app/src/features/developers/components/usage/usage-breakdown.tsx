import type { FC } from "react";

import { Card } from "@perpix/ui/components/card";
import { Progress } from "@perpix/ui/components/progress";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useMoney } from "../../hooks/use-money";

interface Props {
  title: string;
  /** Spend of the whole period, in micro-dollars. */
  total: number;
  rows: readonly {
    id: string;
    label: string;
    requests: number;
    charged: number;
  }[];
}

export const UsageBreakdown: FC<Props> = ({ title, total, rows }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const money = useMoney();
  const number = new Intl.NumberFormat(i18n.language);

  return (
    <Card variant="flat" className="flex flex-col gap-4">
      <h3 className="text-headline font-semibold">{title}</h3>
      <ul className="flex flex-col gap-4">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-3">
              <Typography variant="subhead" truncate render={<span />}>
                <bdi>{row.label}</bdi>
              </Typography>
              <div className="flex shrink-0 flex-col items-end tabular-nums">
                <Typography
                  variant="subhead"
                  weight="semibold"
                  numeric
                  render={<span />}
                >
                  {money.formatPrimary(row.charged)}
                </Typography>
                {money.formatSecondary(row.charged) && (
                  <Typography
                    variant="caption"
                    tone="muted"
                    numeric
                    render={<span />}
                  >
                    {money.formatSecondary(row.charged)}
                  </Typography>
                )}
              </div>
            </div>
            <Progress
              aria-label={row.label}
              size="sm"
              variant="tinted"
              max={Math.max(1, total)}
              value={row.charged}
            />
            <Typography variant="caption" tone="muted" numeric>
              {t("pages.developers.usage.requests", {
                count: number.format(row.requests),
              })}
            </Typography>
          </li>
        ))}
      </ul>
    </Card>
  );
};
