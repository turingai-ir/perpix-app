import type { FC } from "react";
import { ShieldCheckIcon } from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Card } from "@perpix/ui/components/card";
import {
  Chart,
  ChartCanvas,
  ChartDescription,
  ChartHeader,
  ChartTitle,
} from "@perpix/ui/components/chart";
import { Typography } from "@perpix/ui/components/typography";
import type { SchemaLlmUserDailyUsageResponse } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatApiTokenAmount, formatTomanFromUsdmicro } from "../model/limits";

interface Props {
  report: SchemaLlmUserDailyUsageResponse;
  irrPerUsd?: number;
}

export const UsageCharts: FC<Props> = ({ report, irrPerUsd }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const numFmt = new Intl.NumberFormat(i18n.language);
  const dateFmt = new Intl.DateTimeFormat(i18n.language, {
    month: "short",
    day: "numeric",
  });

  const dailyLabels = report.daily.map((d) =>
    dateFmt.format(new Date(`${d.date}T00:00:00Z`)),
  );
  const dailySpendData = {
    labels: dailyLabels,
    datasets: [
      {
        label: t("pages.developers.usage.chartSpendLabel"),
        data: report.daily.map((d) => d.charged_usdmicro / 1000),
        backgroundColor: "rgba(139, 92, 246, 0.75)",
        borderRadius: 6,
      },
    ],
  };

  const modelData = {
    labels: report.by_model.map((m) => m.model_name),
    datasets: [
      {
        label: t("pages.developers.usage.chartRequestsLabel"),
        data: report.by_model.map((m) => m.requests),
        backgroundColor: "rgba(56, 189, 248, 0.75)",
        borderRadius: 6,
      },
    ],
  };

  const totalToman = formatTomanFromUsdmicro(
    report.total_charged_usdmicro,
    irrPerUsd,
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card variant="flat" padding="sm" className="flex flex-col gap-1">
          <Typography variant="caption" tone="muted">
            {t("pages.developers.usage.kpiTotal")}
          </Typography>
          <Typography variant="title-3" weight="semibold" numeric>
            {numFmt.format(report.total_requests)}
          </Typography>
        </Card>
        <Card variant="flat" padding="sm" className="flex flex-col gap-1">
          <Typography variant="caption" tone="muted">
            {t("pages.developers.usage.kpiSettled")}
          </Typography>
          <Typography variant="title-3" weight="semibold" numeric>
            {numFmt.format(report.total_settled)}
          </Typography>
        </Card>
        <Card variant="flat" padding="sm" className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-1">
            <Typography variant="caption" tone="muted">
              {t("pages.developers.usage.kpiReleased")}
            </Typography>
            <Badge variant="success" size="sm" className="gap-1">
              <ShieldCheckIcon aria-hidden="true" className="size-3" />
              {t("pages.developers.usage.zeroChargeBadge")}
            </Badge>
          </div>
          <Typography variant="title-3" weight="semibold" numeric>
            {numFmt.format(report.total_released)}
          </Typography>
        </Card>
        <Card variant="flat" padding="sm" className="flex flex-col gap-1">
          <Typography variant="caption" tone="muted">
            {t("pages.developers.usage.kpiSpend", {
              days: numFmt.format(report.days),
            })}
          </Typography>
          <Typography variant="title-3" weight="semibold" numeric>
            <bdi>{formatApiTokenAmount(report.total_charged_usdmicro)}</bdi>
          </Typography>
          {totalToman && (
            <Typography variant="caption" tone="muted" numeric>
              {t("pages.developers.pricing.tomanApprox", {
                amount: totalToman,
              })}
            </Typography>
          )}
        </Card>
      </div>

      {report.daily.length > 0 && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Chart variant="default">
            <ChartHeader>
              <ChartTitle>
                {t("pages.developers.usage.chartDailyTitle")}
              </ChartTitle>
              <ChartDescription>
                {t("pages.developers.usage.chartDailyDesc", {
                  days: numFmt.format(report.days),
                })}
              </ChartDescription>
            </ChartHeader>
            <ChartCanvas
              type="bar"
              size="sm"
              data={dailySpendData}
              ariaLabel={t("pages.developers.usage.chartDailyTitle")}
            />
          </Chart>
          <Chart variant="default">
            <ChartHeader>
              <ChartTitle>
                {t("pages.developers.usage.chartModelTitle")}
              </ChartTitle>
              <ChartDescription>
                {t("pages.developers.usage.chartModelDesc")}
              </ChartDescription>
            </ChartHeader>
            <ChartCanvas
              type="bar"
              size="sm"
              data={modelData}
              ariaLabel={t("pages.developers.usage.chartModelTitle")}
            />
          </Chart>
        </div>
      )}
    </div>
  );
};

export default UsageCharts;
