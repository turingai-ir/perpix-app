import { IconWell } from "@perpix/ui/components/icon-well";
import { useLocation } from "react-router";
import { WalletCardsIcon } from "@animateicons/react/lucide";

import {
  PaymentBreakdown,
  PaymentRedirectControls,
  savePaymentReturnTo,
  useLeaveWhenPaid,
  usePaymentDetails,
} from "@/features/payment";
import type { SchemaPaymentResponse } from "@/shared/api";
import ErrorSection from "@/shared/components/error-section";
import LoadingSection from "@/shared/components/loading-section";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatLocalizedNumber } from "@/shared/utils";
import { formatUsdEquivalent } from "../model/format-usd";
import {
  WalletChargeDescription,
  WalletChargeTitle,
} from "./wallet-charge-surface";

type WalletChargeConfirmStepProps = {
  amountTokens: string;
  payment: SchemaPaymentResponse & { payment_url: string };
  onEdit: () => void;
  onClose: () => void;
};

/** Step 2 inside the same modal: connects the credit being bought to the server's final invoice before redirect. */
export function WalletChargeConfirmStep({
  amountTokens,
  payment,
  onEdit,
  onClose,
}: WalletChargeConfirmStepProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const location = useLocation();
  const details = usePaymentDetails(payment.id);
  useLeaveWhenPaid(payment.execution_uuid, onClose);

  const tokens = Number(amountTokens);
  const usdmicro = Number.isFinite(tokens) && tokens > 0 ? tokens * 1000 : null;
  const matchesPurchase =
    details.data?.id === payment.id &&
    details.data.currency === payment.currency &&
    details.data.total_amount === payment.amount;

  return (
    <div className="space-y-5">
      <header className="pe-12">
        <IconWell tone="primary" className="mb-3">
          <WalletCardsIcon />
        </IconWell>
        <WalletChargeTitle className="text-title-3 font-semibold">
          {t("pages.payment.redirect.title")}
        </WalletChargeTitle>
        <WalletChargeDescription className="mt-2 leading-6">
          {t("pages.payment.redirect.description")}
        </WalletChargeDescription>
      </header>

      {usdmicro !== null ? (
        <div className="flex items-center justify-between gap-3 rounded-control bg-primary/8 p-inset-sm text-body">
          <span className="text-muted-foreground">
            {t("pages.app.layout.sidebar.balanceCard.chargeWallet.creditLabel")}
          </span>
          <span className="font-semibold text-foreground tabular-nums">
            {formatLocalizedNumber({ value: tokens })} {t("common.token")}{" "}
            <bdi dir="ltr" className="font-normal text-muted-foreground">
              ({formatUsdEquivalent(usdmicro)})
            </bdi>
          </span>
        </div>
      ) : null}

      {details.isLoading ? <LoadingSection variant="dialog" /> : null}
      {details.isError || (details.isSuccess && !matchesPurchase) ? (
        <ErrorSection onRetry={() => void details.refetch()} />
      ) : null}
      {details.data && matchesPurchase ? (
        <>
          <PaymentBreakdown payment={details.data} />
          <PaymentRedirectControls
            paymentUrl={payment.payment_url}
            onEdit={onEdit}
            onBeforeRedirect={() =>
              savePaymentReturnTo(
                payment.execution_uuid,
                `${location.pathname}${location.search}`,
              )
            }
          />
        </>
      ) : null}
    </div>
  );
}
