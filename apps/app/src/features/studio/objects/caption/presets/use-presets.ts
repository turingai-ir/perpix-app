import { useQuery } from "@tanstack/react-query";
import { listPresets } from "./presets";

export const presetsKey = ["studio", "caption-presets"] as const;

export function usePresets(enabled = true) {
  return useQuery({
    queryKey: presetsKey,
    queryFn: ({ signal }) => listPresets(signal),
    staleTime: 5 * 60_000,
    enabled,
  });
}
