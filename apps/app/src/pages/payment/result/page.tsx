import { useEffect } from "react";
import { useParams } from "react-router";
import { useQueryClient } from "@tanstack/react-query";

import { edition } from "#edition";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { trackEvent } from "@/shared/lib/analytics";
import { readPlanPurchase } from "@/shared/lib/plan-purchase";
import { formatTokenAmount } from "@/shared/utils";
import { isPaymentAffectedQueryKey } from "@/features/payment";
import { PaymentResultPage } from "@/features/payment/components/payment-result-page";
import {
  PlanWelcome,
  useActiveSubscription,
  usePlanLook,
} from "@/features/pricing";
import { useWallet, WalletNextStep } from "@/features/wallet";
import { Alert, AlertDescription } from "@perpix/ui/components/alert";

/** Mounted only after fulfillment, so it reads the freshly bought plan or wallet balance. */
function PurchaseNextStep() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { paymentUuid } = useParams<{ paymentUuid: string }>();
  const bought = readPlanPurchase(paymentUuid);
  const queryClient = useQueryClient();
  usePlanLook();
  useEffect(() => trackEvent("purchase_paid"), []);
  // The last known plan comes from the cache; what was just bought must not wait for it to age.
  useEffect(() => {
    void queryClient.invalidateQueries({
      predicate: ({ queryKey }) =>
        isPaymentAffectedQueryKey(queryKey) &&
        !queryKey.includes("/api/v1/payment-executions/{execution_uuid}"),
    });
  }, [queryClient]);

  const paysFromWallet = edition.hasWallet && bought !== "caption";
  const hasCorePlan =
    useActiveSubscription(paysFromWallet).data?.plan.is_default === false;
  const walletState = useWallet(
    paysFromWallet && (hasCorePlan || !bought),
  );
  const balance = walletState.data?.balance_usdmicro;
  // An empty wallet stops the first generation: charging it, offered below, is then the one next step.
  const hasAction = bought === "caption" || (balance ?? 0) > 0;

  return (
    <>
      {bought ? <PlanWelcome kind={bought} hasAction={hasAction} /> : null}
      {paysFromWallet && !bought && typeof balance === "number" ? (
        <Alert className="mb-2 text-start">
          <AlertDescription className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">
              {t("pages.payment.result.newBalance")}
            </span>
            <strong className="text-foreground tabular-nums">
              {formatTokenAmount(balance)} {t("common.token")}
            </strong>
          </AlertDescription>
        </Alert>
      ) : null}
      {paysFromWallet ? (
        <WalletNextStep hasPaidSubscription={hasCorePlan} />
      ) : null}
    </>
  );
}

export default function PaymentResultRoute() {
  return <PaymentResultPage successNextStep={<PurchaseNextStep />} />;
}
