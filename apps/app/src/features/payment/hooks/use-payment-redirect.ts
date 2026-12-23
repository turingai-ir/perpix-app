import { useCallback, useEffect, useRef } from "react";

import { useSecondsCountDown } from "@/shared/hooks";

/**
 * Redirects to the gateway once, after the countdown or on demand. In the Android app the gateway opens in the browser
 * and this page stays: a user who comes back without paying can go there again.
 */
export function usePaymentRedirect(paymentUrl: string, totalSeconds: number) {
  const { seconds } = useSecondsCountDown(totalSeconds);
  const redirected = useRef(false);
  const redirect = useCallback(() => {
    if (redirected.current) return;
    redirected.current = true;
    window.location.assign(paymentUrl);
  }, [paymentUrl]);
  useEffect(() => {
    const allowAgain = () => {
      if (document.visibilityState === "visible") redirected.current = false;
    };
    document.addEventListener("visibilitychange", allowAgain);
    return () => document.removeEventListener("visibilitychange", allowAgain);
  }, []);
  useEffect(() => {
    if (seconds === 0) redirect();
  }, [seconds, redirect]);

  return { redirect, seconds };
}
