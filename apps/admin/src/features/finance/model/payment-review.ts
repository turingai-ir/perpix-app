import type { PaymentDecision } from "../services/finance-service";
import type { PaymentsRow } from "./types";

/**
 * What an admin can still do with a payment. Only what was not delivered is
 * redelivered; a repeated payment of what was delivered can only be closed.
 * The backend enforces the same rule.
 */
export function paymentDecisions(
  payment: Pick<
    PaymentsRow,
    "fulfillment_status" | "review_reason" | "resolved_at"
  >,
): PaymentDecision[] {
  if (payment.resolved_at) return [];
  if (payment.fulfillment_status === "NEEDS_REVIEW") {
    return ["redeliver", "resolve"];
  }
  const isRepeated =
    payment.fulfillment_status === "SUCCEEDED" &&
    Boolean(payment.review_reason);
  return isRepeated ? ["resolve"] : [];
}
