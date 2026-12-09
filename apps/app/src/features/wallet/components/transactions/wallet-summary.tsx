import { ArrowDownToLineIcon, ArrowUpFromLineIcon, RotateCcwIcon } from "@animateicons/react/lucide";

import { FinanceSummary } from "@/shared/components/finance/finance-summary";
import {
  WalletTransactionTypeEnumMap,
  type SchemaWalletTransactionResponse,
} from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount } from "@/shared/utils";

export function WalletSummary({
  transactions,
}: {
  transactions: readonly SchemaWalletTransactionResponse[];
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const total = (type: SchemaWalletTransactionResponse["type"]) =>
    transactions
      .filter((transaction) => transaction.type === type)
      .reduce((sum, transaction) => sum + transaction.amount_usdmicro, 0);
  const unit = t("common.token");

  return (
    <FinanceSummary
      items={[
        {
          label: t("pages.profile.finance.depositTotal"),
          value: formatTokenAmount(total(WalletTransactionTypeEnumMap.DEPOSIT)),
          unit,
          icon: ArrowDownToLineIcon,
          tone: "positive",
        },
        {
          label: t("pages.profile.finance.withdrawTotal"),
          value: formatTokenAmount(
            total(WalletTransactionTypeEnumMap.WITHDRAW),
          ),
          unit,
          icon: ArrowUpFromLineIcon,
          tone: "negative",
        },
        {
          label: t("pages.profile.finance.refundTotal"),
          value: formatTokenAmount(total(WalletTransactionTypeEnumMap.REFUND)),
          unit,
          icon: RotateCcwIcon,
          tone: "neutral",
        },
      ]}
    />
  );
}
