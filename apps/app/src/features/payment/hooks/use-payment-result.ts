import { useNavigate, useParams } from "react-router";
import { loadPageSafely } from "@/features/auth";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { movePlanPurchase } from "@/shared/lib/plan-purchase";
import { isNativeCapacitor } from "@/shared/lib/platform";
import { isSafeExternalUrl } from "@/shared/utils/safe-external-url";
import { movePaymentReturnTo } from "../services/checkout-session";
import { usePaymentStatus, useRetryPayment } from "./payment-queries";
import { getPaymentViewStatus } from "../model/payment-status";

export function usePaymentResult() {
  const { paymentUuid } = useParams<{ paymentUuid: string }>();
  const navigate = useNavigate();
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const {
    data: payment,
    refetch,
    isLoading,
    isError,
  } = usePaymentStatus(paymentUuid);
  const retryState = useRetryPayment();
  const status = payment ? getPaymentViewStatus(payment) : "pending";

  const canRetry =
    Boolean(payment) &&
    !payment!.requires_review &&
    payment!.fulfillment_status !== "NEEDS_REVIEW" &&
    payment!.financial_status === "PENDING" &&
    (payment!.status === "FAILED" || payment!.status === "EXPIRED");

  const retryPayment = () => {
    if (!payment) return;
    retryState.mutate(
      { params: { path: { intent_uuid: payment.id } } },
      {
        onSuccess: (result: {
          payment_url?: string | null;
          execution_uuid: string;
        }) => {
          movePlanPurchase(paymentUuid, result.execution_uuid);
          movePaymentReturnTo(paymentUuid, result.execution_uuid);
          const resultPath = `/payment/verify/${result.execution_uuid}`;
          if (!result.payment_url || !isSafeExternalUrl(result.payment_url)) {
            void loadPageSafely(resultPath);
            return;
          }
          window.location.assign(result.payment_url);
          // There the gateway opens in the browser: wait here for the new payment, not on the failed one.
          if (isNativeCapacitor()) void navigate(resultPath, { replace: true });
        },
      },
    );
  };

  let accent: "success" | "pending" | "failed" = "pending";
  if (status === "succeeded") accent = "success";
  if (status === "failed" || status === "review") accent = "failed";

  return {
    t,
    payment,
    refetch,
    isLoading,
    isError,
    status,
    accent,
    canRetry,
    isRetrying: retryState.isPending,
    retryError: retryState.isError,
    retryPayment,
  };
}
