import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getTranscriptQuota, quotaKey } from "./transcript-quota";

/** A little after the moment, so the server's own clock has certainly let the slot go. */
const RESET_GRACE_MS = 1_500;

/**
 * Where the user stands against their plan's daily limit while the panel is open. It is read fresh each time the
 * panel opens, and read again by itself the moment the limit frees a slot, so a user waiting at the limit finds
 * the button back without reloading. When it cannot be read nothing is blocked: the server decides either way.
 */
export function useTranscriptQuota(open: boolean) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: quotaKey,
    queryFn: ({ signal }) => getTranscriptQuota(signal),
    enabled: open,
    staleTime: 0,
    retry: false,
  });

  const resetsAt = query.data?.resets_at;
  useEffect(() => {
    if (!open || !resetsAt) return;
    const wait = Math.max(Date.parse(resetsAt) - Date.now(), 0);
    const timer = setTimeout(
      () => void client.invalidateQueries({ queryKey: quotaKey }),
      wait + RESET_GRACE_MS,
    );
    return () => clearTimeout(timer);
  }, [open, resetsAt, client]);

  return {
    quota: query.data,
    /** It was read just now, or could not be: what an earlier panel read does not count, it may be used up since. */
    settled: !query.isFetching,
    /** Reads it again, as after a request that may have used one up. */
    refresh: () => client.invalidateQueries({ queryKey: quotaKey }),
  };
}
