import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@perpix/ui/components/table";
import { useAppTranslate } from "@/shared/hooks";
import { formatJalaliDateTime } from "@/shared/lib/date";
import type { SchemaWalletTransactionResponse } from "@/shared/api";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount } from "@/shared/utils";

import { WalletTransactionType } from "./wallet-transaction-type";
import {
  FINANCE_TABLE_ID_CLASS,
  FINANCE_TABLE_SHELL_CLASS,
} from "@/shared/components/finance/finance-styles";

export function WalletTable({
  transactions,
}: {
  transactions: readonly SchemaWalletTransactionResponse[];
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <div className={FINANCE_TABLE_SHELL_CLASS}>
      <Table variant="plain">
        <caption className="sr-only">
          {t("pages.profile.finance.walletArchive")}
        </caption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">
              {t("pages.profile.finance.trackingId")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.payments.type")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.payments.amount")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.finance.beforeBalance")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.finance.afterBalance")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.payments.date")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((transaction) => (
            <TableRow key={transaction.transaction_uuid}>
              <TableCell>
                <bdi
                  className={FINANCE_TABLE_ID_CLASS}
                  title={transaction.transaction_uuid}
                >
                  {transaction.transaction_uuid}
                </bdi>
              </TableCell>
              <TableCell>
                <WalletTransactionType type={transaction.type} />
              </TableCell>
              <TableCell className="font-semibold">
                {formatTokenAmount(transaction.amount_usdmicro)}{" "}
                {t("common.token")}
              </TableCell>
              <TableCell>
                {formatTokenAmount(transaction.balance_before)}{" "}
                {t("common.token")}
              </TableCell>
              <TableCell>
                {formatTokenAmount(transaction.balance_after)}{" "}
                {t("common.token")}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {formatJalaliDateTime(transaction.created_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
