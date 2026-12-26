import type { FC, ReactNode } from "react";
import { Link } from "react-router";

import LoadingSection from "@/shared/components/loading-section";
import ErrorSection from "@/shared/components/error-section";
import { Button, buttonVariants } from "@perpix/ui/components/button";
import { supportMailto } from "@/features/legal";
import { cn } from "@/shared/lib/utils";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { PaymentAmount } from "./payment-amount";
import { PaymentReceipt } from "./payment-receipt";
import { usePaymentResult } from "../hooks/use-payment-result";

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
    retryPayment,
  } = usePaymentResult();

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

  return (
    <PaymentReceipt
      accent={accent}
      title={t(`pages.payment.result.states.${status}.title`)}
      description={
        <>
          {t(`pages.payment.result.states.${status}.description`)}
          {payment.financial_status === "SUCCEEDED" &&
          payment.fulfillment_status !== "SUCCEEDED" ? (
            <span className="mt-2 block">
              {t("pages.payment.result.fulfillmentPending")}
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
          {status === "failed" ||
          status === "review" ||
          status === "processing" ? (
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
            to={APP_ROUTES_KEY.app.path}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-touch w-full",
            )}
          >
            {t("pages.payment.result.return")}
          </Link>
        </>
      }
    />
  );
};

export default PaymentResultPage;
