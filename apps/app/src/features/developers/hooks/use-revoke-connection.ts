import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { HttpStatus } from "@/shared/utils";
import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";
import type { ApiKeyItem, useApiKeys } from "./use-api-keys";

/** Resolves to true when the key is gone, whether this call removed it or something else already had. */
export function useRevokeConnection(keys: ReturnType<typeof useApiKeys>) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return async ({ uuid, name }: ApiKeyItem): Promise<boolean> => {
    try {
      await keys.revokeKey(uuid);
      toast.success(t("pages.profile.apiKeys.revokeSuccess", { name }));
      return true;
    } catch (error) {
      const missing =
        error instanceof FetchHttpError &&
        error.response.status === HttpStatus.NOT_FOUND;
      if (!missing) return false;
      toast.error(t("pages.profile.apiKeys.revokeMissing"));
      void keys.refresh();
      return true;
    }
  };
}
