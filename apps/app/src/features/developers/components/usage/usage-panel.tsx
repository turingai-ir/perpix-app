import { type FC, lazy, Suspense, useState } from "react";

import { Card } from "@perpix/ui/components/card";
import { Chip, ChipGroup } from "@perpix/ui/components/chip";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { Typography } from "@perpix/ui/components/typography";
import type { SchemaApiTokenResponse } from "@/shared/api";
import {
  ProfileListEmpty,
  ProfileListError,
  ProfileListLoading,
} from "@/shared/components/finance";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useGatewayDailyUsage } from "../../hooks/use-gateway-daily-usage";
import { useModelLabel } from "../../hooks/use-model-label";
import { useMoney } from "../../hooks/use-money";
import { USAGE_PERIODS, type UsagePeriod } from "../../model/usage";
import { RequestLog } from "./request-log";
import { UsageBreakdown } from "./usage-breakdown";
import { UsageProblems } from "./usage-problems";

const SpendChart = lazy(() => import("./spend-chart"));

interface Props {
  allKeysById: ReadonlyMap<string, SchemaApiTokenResponse>;
  now: number;
}

/** How much and where first, then what was refused, and single requests only on demand. */
export const UsagePanel: FC<Props> = ({ allKeysById, now }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [days, setDays] = useState<UsagePeriod>(7);
  const usage = useGatewayDailyUsage(days);
  const money = useMoney();
  const modelLabel = useModelLabel();
  const number = new Intl.NumberFormat(i18n.language);
  const report = usage.data;

  const keyName = (uuid: string | null) =>
    (uuid && allKeysById.get(uuid)?.name) ||
    t("pages.developers.usage.deletedKey");

  return (
    <div className="flex flex-col gap-block">
      <ChipGroup aria-label={t("pages.developers.usage.period")}>
        {USAGE_PERIODS.map((period) => (
          <Chip
            key={period}
            size="sm"
            variant={days === period ? "tinted" : "flat"}
            aria-pressed={days === period}
            onClick={() => setDays(period)}
          >
            {t(`pages.developers.usage.periods.${period}`)}
          </Chip>
        ))}
      </ChipGroup>

      {usage.isPending && <ProfileListLoading />}
      {usage.isError && (
        <ProfileListError onRetry={() => void usage.refetch()} />
      )}
      {report && (
        <Card variant="flat" className="flex flex-col gap-1">
          <Typography variant="footnote" tone="muted">
            {t("pages.developers.usage.spent")}
          </Typography>
          <div className="flex flex-wrap items-baseline gap-2">
            <Typography variant="title-2" weight="semibold" numeric>
              {money.formatPrimary(report.total_charged_usdmicro)}
            </Typography>
            {money.formatSecondary(report.total_charged_usdmicro) && (
              <Typography variant="footnote" tone="muted" numeric>
                {money.formatSecondary(report.total_charged_usdmicro)}
              </Typography>
            )}
          </div>
          <Typography variant="footnote" tone="muted" numeric>
            {t("pages.developers.usage.requests", {
              count: number.format(report.total_requests),
            })}
            {report.total_released > 0 &&
              ` · ${t("pages.developers.usage.failedFree", { count: number.format(report.total_released) })}`}
          </Typography>
        </Card>
      )}

      <UsageProblems days={days} now={now} allKeysById={allKeysById} />

      {report && report.total_requests === 0 && (
        <ProfileListEmpty title={t("pages.developers.usage.empty")} />
      )}
      {report && report.total_requests > 0 && (
        <>
          {days > 1 && (
            <Suspense fallback={<Skeleton className="h-64 rounded-card" />}>
              <SpendChart daily={report.daily} days={days} now={now} />
            </Suspense>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            <UsageBreakdown
              title={t("pages.developers.usage.byConnection")}
              total={report.total_charged_usdmicro}
              rows={report.by_key.map((row) => ({
                id: row.token_uuid ?? "deleted",
                label: keyName(row.token_uuid),
                requests: row.requests,
                charged: row.charged_usdmicro,
              }))}
            />
            <UsageBreakdown
              title={t("pages.developers.usage.byModel")}
              total={report.total_charged_usdmicro}
              rows={report.by_model.map((row) => ({
                id: row.model_name,
                label: modelLabel(row.model_name),
                requests: row.requests,
                charged: row.charged_usdmicro,
              }))}
            />
          </div>
        </>
      )}

      <RequestLog keyName={keyName} modelLabel={modelLabel} />
    </div>
  );
};
