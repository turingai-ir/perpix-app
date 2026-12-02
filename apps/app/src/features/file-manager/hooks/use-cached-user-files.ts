import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  type InfiniteData,
  matchQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { userFilesKey, type UserFileItem } from "../model/contracts";

type Files = InfiniteData<{
  files: readonly UserFileItem[];
  has_next: boolean;
}>;

/**
 * The user's files already loaded by any file list, by uuid; a file no list has
 * loaded yet is absent. Re-renders when a list reloads (e.g. after an upload).
 */
export function useCachedUserFiles(ids: readonly string[]) {
  const client = useQueryClient();
  const subscribe = useCallback(
    (notify: () => void) =>
      // Only a file list receiving data matters; other queries (previews) are
      // created while other components render and must not re-render this one.
      client.getQueryCache().subscribe((event) => {
        if (
          event.type === "updated" &&
          event.action.type === "success" &&
          matchQuery({ queryKey: userFilesKey }, event.query)
        )
          notify();
      }),
    [client],
  );
  const version = useSyncExternalStore(subscribe, () =>
    client
      .getQueryCache()
      .findAll({ queryKey: userFilesKey })
      .reduce(
        (latest, query) => Math.max(latest, query.state.dataUpdatedAt),
        0,
      ),
  );
  const key = ids.join("|");

  return useMemo(() => {
    const wanted = new Set(key.split("|").filter(Boolean));
    const found = new Map<string, UserFileItem>();
    for (const [, data] of client.getQueriesData<Files>({
      queryKey: userFilesKey,
    })) {
      for (const page of data?.pages ?? []) {
        for (const file of page.files) {
          if (file.uuid && wanted.has(file.uuid)) found.set(file.uuid, file);
        }
      }
    }
    return found;
    // `version` changes whenever a file list reloads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, key, version]);
}
