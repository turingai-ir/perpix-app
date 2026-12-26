import { useCallback, useEffect, useState } from "react";
import { PaymentConfirmationDialog } from "./payment-confirmation-dialog";
import type { SchemaPaymentResponse } from "@/shared/api";
import { isSafeExternalUrl } from "@/shared/utils/safe-external-url";

type PendingPayment = SchemaPaymentResponse & { payment_url: string };
type PaymentRedirectListener = (payment: PendingPayment) => void;
const paymentRedirectListeners = new Set<PaymentRedirectListener>();

function emitPaymentRedirect(payment: SchemaPaymentResponse): boolean {
  if (
    !payment.payment_url ||
    !isSafeExternalUrl(payment.payment_url) ||
    payment.requires_review ||
    payment.status !== "PENDING" ||
    payment.financial_status !== "PENDING"
  ) {
    return false;
  }
  const pending = { ...payment, payment_url: payment.payment_url };
  paymentRedirectListeners.forEach((listener) => listener(pending));
  return true;
}

export function PaymentRedirectPortal() {
  const [payment, setPayment] = useState<PendingPayment | null>(null);
  const close = useCallback(() => setPayment(null), []);
  useEffect(() => {
    paymentRedirectListeners.add(setPayment);
    return () => {
      paymentRedirectListeners.delete(setPayment);
    };
  }, []);
  return payment ? (
    <PaymentConfirmationDialog
      key={payment.id}
      payment={payment}
      onClose={close}
    />
  ) : null;
}

export function usePaymentRedirect() {
  return { openPaymentUrl: emitPaymentRedirect };
}
