import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect } from "react";
import type { EventSourceMessage } from "@microsoft/fetch-event-source";

import {
  PAYMENT_EVENTS_PATH,
  isPaymentAffectedQueryKey,
  isPaymentChangedEvent,
} from "../model/payment-events";

import { useAuthorizedStream } from "@/features/auth";
import { isNativeCapacitor } from "@/shared/lib/platform";

/** The server pings every 15 seconds; two missed pings mean the connection died without saying so. */
const IDLE_TIMEOUT_MS = 35_000;

/** Refreshes payment, wallet and subscription queries on payment events. */
export function usePaymentEvents() {
  const queryClient = useQueryClient();

  const refreshPaymentQueries = useCallback(() => {
    void queryClient.invalidateQueries({
      predicate: ({ queryKey }) => isPaymentAffectedQueryKey(queryKey),
    });
  }, [queryClient]);

  const handleEvent = useCallback(
    (message: EventSourceMessage) => {
      if (isPaymentChangedEvent(message)) refreshPaymentQueries();
    },
    [refreshPaymentQueries],
  );

  // No replay or cursor exists, so every reconnect re-reads the snapshot.
  const handleOpen = useCallback(
    (isReconnect: boolean) => {
      if (isReconnect) refreshPaymentQueries();
    },
    [refreshPaymentQueries],
  );

  useAuthorizedStream({
    path: PAYMENT_EVENTS_PATH,
    onEvent: handleEvent,
    onOpen: handleOpen,
    idleTimeoutMs: IDLE_TIMEOUT_MS,
  });

  // An app lives for days in the background, where events are missed: read the balance again on return.
  useEffect(() => {
    if (!isNativeCapacitor()) return;
    const onReturn = () => {
      if (document.visibilityState === "visible") refreshPaymentQueries();
    };
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
  }, [refreshPaymentQueries]);
}
