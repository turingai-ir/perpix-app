import type { SchemaPaymentBody } from "@/shared/api";

type PaymentState = Pick<
  SchemaPaymentBody,
  "status" | "financial_status" | "fulfillment_status" | "requires_review"
>;

export type PaymentViewStatus =
  | "pending"
  | "processing"
  | "succeeded"
  | "failed"
  | "review";

export function getPaymentViewStatus(payment: PaymentState): PaymentViewStatus {
  if (payment.requires_review || payment.fulfillment_status === "NEEDS_REVIEW")
    return "review";
  if (payment.financial_status === "SUCCEEDED") {
    return payment.fulfillment_status === "SUCCEEDED"
      ? "succeeded"
      : "processing";
  }
  if (
    payment.financial_status === "CLOSED" ||
    payment.status === "FAILED" ||
    payment.status === "EXPIRED"
  ) {
    return "failed";
  }
  return "pending";
}
