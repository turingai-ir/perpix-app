import { useEffect, useState, type FC, type ReactNode } from "react";
import { Link } from "react-router";

import { APP_ROUTES_KEY } from "@/app/router/routes";
import { supportMailto } from "@/features/legal";
import ErrorSection from "@/shared/components/error-section";
import LoadingSection from "@/shared/components/loading-section";
import { cn } from "@/shared/lib/utils";
import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button, buttonVariants } from "@perpix/ui/components/button";
import { readPaymentReturnTo } from "../services/checkout-session";
import { usePaymentResult } from "../hooks/use-payment-result";
import { PaymentAmount } from "./payment-amount";
import { PaymentReceipt } from "./payment-receipt";

const SLOW_PENDING_MS = 45_000;

type Props = {
  /** Guidance shown once the purchase is paid and fulfilled. */
  successNextStep?: ReactNode;
};

export const PaymentResultPage: FC<Props> = ({ successNextStep }) => {
  const {
    t,
    payment,
    refetch,
    isLoading,
    isError,
    status,
    accent,
    canRetry,
    isRetrying,
    retryError,
    retryPayment,
  } = usePaymentResult();
  const [slowPendingFor, setSlowPendingFor] = useState<string | null>(null);
  const executionUuid = payment?.execution_uuid ?? null;

  useEffect(() => {
    if (status !== "pending" || !executionUuid) return;
    const timer = window.setTimeout(
      () => setSlowPendingFor(executionUuid),
      SLOW_PENDING_MS,
    );
    return () => window.clearTimeout(timer);
  }, [status, executionUuid]);

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <LoadingSection variant="page" />
      </div>
    );
  }

  if (isError || !payment) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <ErrorSection onRetry={() => refetch()} />
      </div>
    );
  }

  const returnTo = readPaymentReturnTo(payment.execution_uuid);
  const slowPending =
    status === "pending" && slowPendingFor === payment.execution_uuid;
  const showHelpLinks =
    status === "failed" ||
    status === "review" ||
    status === "processing" ||
    slowPending;

  return (
    <PaymentReceipt
      accent={accent}
      title={t(`pages.payment.result.states.${status}.title`)}
      description={
        <>
          {t(`pages.payment.result.states.${status}.description`)}
          {status === "review" ? (
            <span className="mt-2 block">
              {t("pages.payment.result.fulfillmentPending")}
            </span>
          ) : null}
          {status === "failed" ? (
            <span className="mt-2 block text-body">
              {t("pages.payment.result.failedReassurance")}
            </span>
          ) : null}
          {status === "pending" && slowPending ? (
            <span className="mt-2 block text-body">
              {t("pages.payment.result.slowPendingHint")}
            </span>
          ) : null}
        </>
      }
      rows={[
        {
          label: t("pages.payment.result.amount"),
          value: (
            <PaymentAmount
              amount={payment.amount}
              currency={payment.currency}
            />
          ),
        },
      ]}
      trackingCode={payment.execution_uuid}
      trackingLabel={t("pages.payment.result.trackingCode")}
      copyLabel={t("pages.payment.result.copyCode")}
      copiedLabel={t("pages.payment.result.copiedCode")}
      actions={
        <>
          {status === "succeeded" && payment.fulfillment_status === "SUCCEEDED"
            ? successNextStep
            : null}
          {retryError ? (
            <Alert variant="destructive" role="alert">
              <AlertDescription>
                {t("pages.payment.result.retryFailed")}
              </AlertDescription>
            </Alert>
          ) : null}
          {canRetry ? (
            <Button
              variant="brand"
              disabled={isRetrying}
              onClick={retryPayment}
              className="h-touch w-full"
            >
              {t("pages.payment.result.retry")}
            </Button>
          ) : null}
          {showHelpLinks ? (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                to={APP_ROUTES_KEY.profile.payments.path}
                className="text-footnote font-medium text-primary underline-offset-4 hover:underline"
              >
                {t("pages.payment.result.viewHistory")}
              </Link>
              <a
                href={supportMailto(
                  `${t("pages.payment.result.supportSubject")} ${payment.execution_uuid}`,
                )}
                className="text-footnote font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {t("pages.payment.result.contactSupport")}
              </a>
            </div>
          ) : null}
          <Link
            to={returnTo ?? APP_ROUTES_KEY.app.path}
            className={cn(
              buttonVariants({
                variant: status === "succeeded" ? "brand" : "outline",
              }),
              "h-touch w-full",
            )}
          >
            {t(
              returnTo
                ? "pages.payment.result.returnPrevious"
                : "pages.payment.result.return",
            )}
          </Link>
        </>
      }
    />
  );
};

export default PaymentResultPage;
