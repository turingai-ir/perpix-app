import { useEffect } from "react";
import { useNavigate } from "react-router";

import { isNativeCapacitor } from "@/shared/lib/platform";
import { getPaymentViewStatus } from "../model/payment-status";
import { usePaymentStatus } from "./payment-queries";

/**
 * In the Android app the gateway opens in the browser and the app stays where it was. Should the bank's link not lead
 * back into the app, this still brings the user to the result once the payment is settled.
 */
export function useLeaveWhenPaid(executionUuid: string, onLeave: () => void) {
  const navigate = useNavigate();
  const { data } = usePaymentStatus(
    isNativeCapacitor() ? executionUuid : undefined,
  );
  const settled = data ? getPaymentViewStatus(data) !== "pending" : false;

  useEffect(() => {
    if (!settled) return;
    onLeave();
    void navigate(`/payment/verify/${executionUuid}`);
  }, [settled, executionUuid, navigate, onLeave]);
}
