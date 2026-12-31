import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createPreset, deletePreset, listPresets } from "./presets";

export const presetsKey = ["studio", "caption-presets"] as const;

export function usePresets(enabled = true) {
  return useQuery({
    queryKey: presetsKey,
    queryFn: ({ signal }) => listPresets(signal),
    staleTime: 5 * 60_000,
    enabled,
  });
}

export function usePresetActions() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: presetsKey });
  const save = useMutation({ mutationFn: createPreset, onSuccess: refresh });
  const remove = useMutation({ mutationFn: deletePreset, onSuccess: refresh });
  return { save, remove };
}
