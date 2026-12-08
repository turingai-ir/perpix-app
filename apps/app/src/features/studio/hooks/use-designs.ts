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

export function useDesign(uuid: string) {
  return useQuery({
    queryKey: designKey(uuid),
    queryFn: ({ signal }) => getDesign(uuid, signal),
    staleTime: 30_000,
    retry: false,
  });
}
