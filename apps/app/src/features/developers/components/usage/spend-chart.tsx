import type { FC } from "react";

import {
  Chart,
  ChartCanvas,
  ChartHeader,
  ChartTitle,
} from "@perpix/ui/components/chart";
import type { SchemaLlmUserDailyUsagePointResponse } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useMoney } from "../../hooks/use-money";
import { limitToInput } from "../../model/money";
import { spendByDay } from "../../model/usage";

interface Props {
  daily: readonly SchemaLlmUserDailyUsagePointResponse[];
  days: number;
  now: number;
}

const SpendChart: FC<Props> = ({ daily, days, now }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { irrPerUsd, unit } = useMoney();
  const title = t("pages.developers.usage.chartTitle", { unit });
  const points = spendByDay(daily, days, now);
  const dayFormat = new Intl.DateTimeFormat(i18n.language, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

  return (
    <Chart variant="default">
      <ChartHeader>
        <ChartTitle>{title}</ChartTitle>
      </ChartHeader>
      <ChartCanvas
        type="bar"
        size="sm"
        ariaLabel={title}
        options={{ plugins: { legend: { display: false } } }}
        data={{
          labels: points.map(({ date }) =>
            dayFormat.format(new Date(`${date}T00:00:00Z`)),
          ),
          datasets: [
            {
              label: title,
              data: points.map(({ usdmicro }) =>
                Number(limitToInput(usdmicro, irrPerUsd)),
              ),
              backgroundColor: "rgba(139, 92, 246, 0.75)",
              borderRadius: 6,
            },
          ],
        }}
      />
    </Chart>
  );
};

export default SpendChart;
