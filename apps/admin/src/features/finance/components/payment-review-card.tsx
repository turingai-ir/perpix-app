import { useState } from "react";
import { TriangleAlertIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@perpix/ui/components/card";
import { useAppTranslate } from "@/hooks";
import type { PaymentDecision } from "../services/finance-service";
import { paymentDecisions } from "../model/payment-review";
import type { PaymentsRow } from "../model/types";
import { PaymentDecisionDialog } from "./payment-decision-dialog";

/** Why a payment waits for a person, and what an admin can do about it. */
export function PaymentReviewCard({ payment }: { payment: PaymentsRow }) {
  const { t } = useAppTranslate();
  const [decision, setDecision] = useState<PaymentDecision | null>(null);

  const decisions = paymentDecisions(payment);
  const isUndelivered = payment.fulfillment_status === "NEEDS_REVIEW";
  if (!isUndelivered && !payment.review_reason && !payment.resolved_at) {
    return null;
  }

  return (
    <Card className="border-warning/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TriangleAlertIcon className="size-4 text-warning" />
          {t("features.finance.payments.review.title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-body">
        {payment.review_reason && (
          <p>
            {t(
              `features.finance.payments.review.reasons.${payment.review_reason}`,
              { defaultValue: payment.review_reason },
            )}
          </p>
        )}
        {payment.resolved_at && (
          <p className="text-muted-foreground">
            {t("features.finance.payments.review.resolved", {
              date: new Date(payment.resolved_at).toLocaleString("fa-IR"),
              note: payment.resolution ?? "",
            })}
          </p>
        )}
        {payment.refusal_reason && (
          <p>
            {t("features.finance.payments.review.refusal")}{" "}
            <code dir="ltr" className="text-footnote">
              {payment.refusal_reason}
            </code>
          </p>
        )}
        {isUndelivered && !payment.resolved_at && (
          <p className="text-muted-foreground">
            {t("features.finance.payments.review.undelivered")}
          </p>
        )}
        {decisions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {decisions.map((option) => (
              <Button
                key={option}
                variant={option === "redeliver" ? "tinted" : "outline"}
                onClick={() => setDecision(option)}
              >
                {t(`features.finance.payments.review.${option}.action`)}
              </Button>
            ))}
          </div>
        )}
      </CardContent>
      {decision && (
        <PaymentDecisionDialog
          key={decision}
          intentUuid={payment.uuid}
          decision={decision}
          onClose={() => setDecision(null)}
        />
      )}
    </Card>
  );
}
