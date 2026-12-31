import type { FC } from "react";
import { Badge } from "@perpix/ui/components/badge";

import { formatLocalizedNumber } from "@/shared/utils";
import {
  FINANCE_PAGE_CLASS,
  FinancePageHeader,
} from "@/shared/components/finance";
import { PaymentDetailsDialog } from "../payment-details-dialog";
import { PaymentSummary } from "./payment-summary";
import { PaymentArchive } from "./payment-archive";
import { usePaymentsPage } from "../../hooks/use-payments-page";

export const PaymentHistoryPage: FC = () => {
  const pageState = usePaymentsPage();
  const { t, payments, detailsId, setDetailsId } = pageState;

  return (
    <div className={FINANCE_PAGE_CLASS} data-finance-page="payments">
      <FinancePageHeader
        title={t("pages.profile.finance.paymentsTitle")}
        description={t("pages.profile.finance.paymentsDescription")}
      >
        <Badge variant="outline">
          {t("pages.profile.finance.resultCount", {
            value: formatLocalizedNumber({ value: payments.length }),
          })}
        </Badge>
      </FinancePageHeader>
      <PaymentSummary payments={payments} />
      <PaymentArchive {...pageState} />
      {detailsId ? (
        <PaymentDetailsDialog
          intentUuid={detailsId}
          onClose={() => setDetailsId(null)}
        />
      ) : null}
    </div>
  );
};

export default PaymentHistoryPage;
