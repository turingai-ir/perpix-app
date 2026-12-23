import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import {
  CONNECTION_POLL_MS,
  CONNECTION_WAIT_MS,
  connectionStatus,
} from "../model/connect-defaults";
import { allTokensQuery } from "./use-api-keys";

/** Watches one new key until a tool uses it. Polls in the background too: the user is in their terminal. */
export function useConnectionStatus(keyUuid: string) {
  const [timedOut, setTimedOut] = useState(false);
  const { data } = useQuery({
    ...allTokensQuery,
    refetchInterval: (query) => {
      const used = query.state.data?.find((k) => k.uuid === keyUuid);
      return timedOut || used?.last_used_at ? false : CONNECTION_POLL_MS;
    },
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: "always",
  });

  useEffect(() => {
    if (timedOut) return;
    const id = window.setTimeout(() => setTimedOut(true), CONNECTION_WAIT_MS);
    return () => window.clearTimeout(id);
  }, [timedOut]);

  const lastUsedAt = data?.find((key) => key.uuid === keyUuid)?.last_used_at;
  return {
    status: connectionStatus(lastUsedAt, timedOut ? CONNECTION_WAIT_MS : 0),
    retry: () => setTimedOut(false),
  };
}
