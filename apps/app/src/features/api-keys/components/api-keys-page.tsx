import { type FC, useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import {
  FINANCE_PAGE_CLASS,
  FinancePageHeader,
  ProfileListEmpty,
  ProfileListError,
  ProfileListLoading,
} from "@/shared/components/finance";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { HttpStatus } from "@/shared/utils";
import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";
import { type ApiKeyItem, useApiKeys } from "../hooks/use-api-keys";
import { ApiKeyCard } from "./api-key-card";
import { CreateApiKeyDialog } from "./create-api-key-dialog";
import { RevokeApiKeyDialog } from "./revoke-api-key-dialog";

export const ApiKeysPage: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const keys = useApiKeys();
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<ApiKeyItem | null>(null);

  const confirmRevoke = async () => {
    if (!revoking) return;
    try {
      await keys.revokeKey(revoking.uuid);
      setRevoking(null);
    } catch (error) {
      // Other failures are reported by the global API error handler.
      if (
        error instanceof FetchHttpError &&
        error.response.status === HttpStatus.NOT_FOUND
      ) {
        toast.error(t("pages.profile.apiKeys.revokeMissing"));
        setRevoking(null);
        keys.refresh();
      }
    }
  };

  const list = () => {
    if (keys.isLoading) return <ProfileListLoading />;
    if (keys.isError) return <ProfileListError onRetry={keys.refresh} />;
    if (keys.items.length === 0)
      return <ProfileListEmpty title={t("pages.profile.apiKeys.empty")} />;
    return keys.items.map((apiKey) => (
      <ApiKeyCard key={apiKey.uuid} apiKey={apiKey} onRevoke={setRevoking} />
    ));
  };

  return (
    <div className={FINANCE_PAGE_CLASS}>
      <FinancePageHeader
        title={t("pages.profile.apiKeys.title")}
        description={t("pages.profile.apiKeys.description")}
      >
        <Button onClick={() => setCreating(true)}>
          {t("pages.profile.apiKeys.create")}
        </Button>
      </FinancePageHeader>
      {keys.isUsageError && keys.items.length > 0 && (
        <div role="alert" className="flex items-center justify-between gap-3">
          <Typography variant="footnote" tone="muted">
            {t("pages.profile.apiKeys.usageFailed")}
          </Typography>
          <Button variant="ghost" size="sm" onClick={keys.retryUsage}>
            {t("pages.profile.apiKeys.retryUsage")}
          </Button>
        </div>
      )}
      <div className="flex flex-col gap-3">{list()}</div>
      {creating && (
        <CreateApiKeyDialog
          isCreating={keys.isCreating}
          createKey={keys.createKey}
          onClose={() => setCreating(false)}
        />
      )}
      {revoking && (
        <RevokeApiKeyDialog
          name={revoking.name}
          isRevoking={keys.isRevoking}
          onConfirm={() => void confirmRevoke()}
          onClose={() => setRevoking(null)}
        />
      )}
    </div>
  );
};
