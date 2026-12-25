import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { DESIGNS_PAGE_SIZE } from "../model/design";
import { getDesign, listDesigns } from "../services/designs";

// Two separate prefixes: the list's cached pages and one design have different shapes.
export const designsKey = ["studio-v2", "designs"] as const;
export const designKey = (uuid: string) =>
  ["studio-v2", "design", uuid] as const;

export function useDesigns() {
  return useInfiniteQuery({
    queryKey: designsKey,
    queryFn: ({ pageParam, signal }) =>
      listDesigns(pageParam, DESIGNS_PAGE_SIZE, signal),
    initialPageParam: 0,
    getNextPageParam: (page, _pages, offset) =>
      page.has_next ? offset + DESIGNS_PAGE_SIZE : undefined,
    select: (data) => data.pages.flatMap((page) => page.items),
    staleTime: 30_000,
  });
}

/**
 * One design, to be opened in the editor. The editor keeps the document it was opened with, so an old copy must
 * never open while a newer one is on its way: what an earlier visit left on the device is always asked for
 * again, and `isRefreshing` says to wait for the answer. With no connection the copy is what there is.
 */
export function useDesign(uuid: string) {
  const design = useQuery({
    queryKey: designKey(uuid),
    queryFn: ({ signal }) => getDesign(uuid, signal),
    staleTime: ({ state }) =>
      state.dataUpdatedAt < performance.timeOrigin ? 0 : 30_000,
    refetchOnReconnect: false,
    retry: false,
  });
  return {
    ...design,
    isRefreshing:
      design.isSuccess && design.fetchStatus === "fetching" && design.isStale,
  };
}
