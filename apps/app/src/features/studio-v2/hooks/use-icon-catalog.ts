import { useQuery } from "@tanstack/react-query";

import { loadIconCatalog } from "../model/icon-catalog";

export function useIconCatalog() {
  return useQuery({
    queryKey: ["studio-v2", "icon-catalog"],
    queryFn: loadIconCatalog,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
