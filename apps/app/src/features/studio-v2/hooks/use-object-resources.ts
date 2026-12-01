import { useQuery } from "@tanstack/react-query";

import { loadObjectResources } from "../objects/registry";

/** Loads what the kinds of object need to be drawn (the icon set, for one), once. */
export function useObjectResources() {
  return useQuery({
    queryKey: ["studio-v2", "object-resources"],
    queryFn: loadObjectResources,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
