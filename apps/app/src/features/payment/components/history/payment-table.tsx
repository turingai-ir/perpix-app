import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@perpix/ui/components/table";
import { Button } from "@perpix/ui/components/button";
import { getPaymentViewStatus, PaymentAmount } from "@/features/payment";
import { useAppTranslate } from "@/shared/hooks";
import { formatJalaliDateTime } from "@/shared/lib/date";
import type { SchemaPaymentHistoryItemResponse } from "@/shared/api";
import { APP_I18_KEYS } from "@/shared/i18n";

import { PaymentStatus } from "./payment-status";
import {
  FINANCE_TABLE_ID_CLASS,
  FINANCE_TABLE_SHELL_CLASS,
} from "@/shared/components/finance/finance-styles";

type Props = {
  payments: readonly SchemaPaymentHistoryItemResponse[];
  onOpenDetails: (id: string) => void;
};

export function PaymentTable({ payments, onOpenDetails }: Props) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <div className={FINANCE_TABLE_SHELL_CLASS}>
      <Table variant="plain">
        <caption className="sr-only">
          {t("pages.profile.finance.paymentArchive")}
        </caption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">
              {t("pages.profile.payments.trackingCode")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.payments.paymentStatus")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.payments.fulfillmentStatus")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.payments.totalAmount")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.payments.type")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.payments.date")}
            </TableHead>
            <TableHead scope="col">
              {t("pages.profile.payments.details")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map(({ payment, target_type, created_at }) => (
            <TableRow key={payment.id}>
              <TableCell>
                <bdi className={FINANCE_TABLE_ID_CLASS} title={payment.id}>
                  {payment.id}
                </bdi>
              </TableCell>
              <TableCell>
                <PaymentStatus status={getPaymentViewStatus(payment)} />
              </TableCell>
              <TableCell>
                {t(
                  `pages.profile.payments.fulfillment.${payment.fulfillment_status}`,
                )}
              </TableCell>
              <TableCell className="font-semibold">
                <PaymentAmount
                  amount={payment.amount}
                  currency={payment.currency}
                />
              </TableCell>
              <TableCell>
                {t(`pages.profile.payments.targets.${target_type}`, {
                  defaultValue: t("pages.profile.payments.targets.other"),
                })}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {formatJalaliDateTime(created_at)}
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  onClick={() => onOpenDetails(payment.id)}
                >
                  {t("pages.profile.payments.details")}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
