import { useCallback, type FC } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useAuthorizedStream } from "@/features/auth";

import { SUPPORT_KEY, useSupportStatus } from "../hooks/support-queries";

const Stream: FC = () => {
  const client = useQueryClient();
  const refresh = useCallback(
    () => void client.invalidateQueries({ queryKey: SUPPORT_KEY }),
    [client],
  );
  const handleEvent = useCallback(
    (message: { event: string }) => {
      if (message.event === "support_changed") refresh();
    },
    [refresh],
  );
  // What happened while the connection was down is read again.
  const handleOpen = useCallback(
    (isReconnect: boolean) => {
      if (isReconnect) refresh();
    },
    [refresh],
  );

  useAuthorizedStream({
    path: "/api/v1/support/events",
    onEvent: handleEvent,
    onOpen: handleOpen,
    idleTimeoutMs: 20_000,
  });

  return null;
};

/** Listens for replies wherever the user is, while support is on. */
export const SupportEvents: FC = () =>
  useSupportStatus().data?.enabled ? <Stream /> : null;
