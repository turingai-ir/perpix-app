import { ArrowDownLeftIcon, ArrowUpRightIcon, RotateCcwIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import {
  WalletTransactionTypeEnumMap,
  type SchemaWalletTransactionTypeEnum,
} from "@/shared/api";
import { APP_I18_KEYS } from "@/shared/i18n";
import { FinanceStatus } from "@/shared/components/finance/finance-status";

const typeView = {
  [WalletTransactionTypeEnumMap.DEPOSIT]: {
    icon: ArrowDownLeftIcon,
    tone: "positive",
  },
  [WalletTransactionTypeEnumMap.WITHDRAW]: {
    icon: ArrowUpRightIcon,
    tone: "negative",
  },
  [WalletTransactionTypeEnumMap.REFUND]: {
    icon: RotateCcwIcon,
    tone: "review",
  },
} as const;

export function WalletTransactionType({
  type,
}: {
  type: SchemaWalletTransactionTypeEnum;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { icon: Icon, tone } = typeView[type];
  return (
    <FinanceStatus tone={tone} icon={Icon}>
      {t(`pages.profile.finance.${type}`)}
    </FinanceStatus>
  );
}
