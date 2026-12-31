import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/hooks";
import { FetchHttpError } from "@/utils/custom-fetch/fetch-errors";
import {
  checkSettings,
  fetchSettings,
  saveSettings,
} from "../services/settings-api";

const settingsKey = ["admin", "settings"] as const;

export function useSettings() {
  return useQuery({ queryKey: settingsKey, queryFn: fetchSettings });
}

/** The layout already shows why a request was refused; only a conflict is left to say here. */
export function useSettingsActions(section: string) {
  const { t } = useAppTranslate();
  const queryClient = useQueryClient();
  const onError = (error: unknown) => {
    if (error instanceof FetchHttpError && error.response.status === 409) {
      toast.error(t("serviceSettings.conflict"));
      void queryClient.invalidateQueries({ queryKey: settingsKey });
    }
  };
  const save = useMutation({
    mutationFn: (values: Record<string, string>) =>
      saveSettings(section, values),
    retry: false,
    onError,
    onSuccess: async () => {
      toast.success(t("serviceSettings.saved"));
      await queryClient.invalidateQueries({ queryKey: settingsKey });
    },
  });
  const check = useMutation({
    mutationFn: (input: { values: Record<string, string>; target?: string }) =>
      checkSettings(section, input.values, input.target),
    retry: false,
    onError,
  });
  return { save, check };
}
