import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { markRead } from "../services/support-api";
import { UNREAD_KEY, useSupportStatus } from "./support-queries";

/** Replies count as seen while the chat is open in a visible tab. */
export function useMarkRead() {
  const client = useQueryClient();
  const { data, dataUpdatedAt } = useSupportStatus();
  const count = data?.count ?? 0;

  useEffect(() => {
    if (!count || document.visibilityState !== "visible") return;
    // A failure leaves the badge, and the next news or visit tries again.
    void markRead()
      .then(() => client.invalidateQueries({ queryKey: UNREAD_KEY }))
      .catch(() => undefined);
  }, [client, count, dataUpdatedAt]);
}
