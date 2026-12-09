import { CircleAlertIcon, CircleCheckBigIcon, HourglassIcon } from "@animateicons/react/lucide";

import { getPaymentViewStatus } from "@/features/payment";
import { FinanceSummary } from "@/shared/components/finance/finance-summary";
import type { SchemaPaymentHistoryItemResponse } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatLocalizedNumber, formatTomanAmount } from "@/shared/utils";

export function PaymentSummary({
  payments,
}: {
  payments: readonly SchemaPaymentHistoryItemResponse[];
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  let paidTotal = 0n;
  let pendingCount = 0;
  let failedCount = 0;

  for (const item of payments) {
    const status = getPaymentViewStatus(item.payment);
    if (item.payment.financial_status === "SUCCEEDED") {
      paidTotal += BigInt(item.payment.amount);
    }
    if (item.payment.financial_status === "PENDING") pendingCount += 1;
    if (status === "failed") failedCount += 1;
  }

  return (
    <FinanceSummary
      items={[
        {
          label: t("pages.profile.finance.paidTotal"),
          value: formatTomanAmount(paidTotal),
          unit: t("common.tomans"),
          icon: CircleCheckBigIcon,
          tone: "positive",
        },
        {
          label: t("pages.profile.finance.pendingCount"),
          value: formatLocalizedNumber({ value: pendingCount }),
          icon: HourglassIcon,
          tone: "neutral",
        },
        {
          label: t("pages.profile.finance.failedCount"),
          value: formatLocalizedNumber({ value: failedCount }),
          icon: CircleAlertIcon,
          tone: "negative",
        },
      ]}
    />
  );
}
