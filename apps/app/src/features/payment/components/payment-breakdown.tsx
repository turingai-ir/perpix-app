import { Card } from "@perpix/ui/components/card";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { PaymentBreakdown as Breakdown } from "../model/payment-money";
import { PaymentAmount } from "./payment-amount";

export function PaymentBreakdown({ payment }: { payment: Breakdown }) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const rows = [
    { label: "pages.payment.redirect.baseAmount", amount: payment.base_amount },
    { label: "pages.payment.redirect.taxAmount", amount: payment.tax_amount },
    {
      label: "pages.payment.redirect.finalAmount",
      amount: payment.total_amount,
    },
  ] as const;
  return (
    <Card variant="subtle" padding="default" render={<dl />} className="m-0">
      {rows.map(({ label, amount }, index) => (
        <div key={label} className="flex items-center justify-between gap-4">
          <dt className="font-medium">{t(label)}</dt>
          <dd className={index === 2 ? "text-title-3 font-semibold" : ""}>
            <PaymentAmount amount={amount} currency={payment.currency} />
          </dd>
        </div>
      ))}
    </Card>
  );
}
