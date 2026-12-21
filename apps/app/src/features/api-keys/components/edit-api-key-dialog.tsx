import { type FC, type FormEvent, useState } from "react";

import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { Input } from "@perpix/ui/components/input";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { ApiKeyItem, UpdateApiKey } from "../hooks/use-api-keys";
import { isDailyAboveMonthly, parseLimit } from "../model/limits";

interface Props {
  apiKey: ApiKeyItem;
  isUpdating: boolean;
  onUpdate: (input: UpdateApiKey) => Promise<void>;
  onClose: () => void;
}

function toInputTokens(usdmicro: number | null | undefined): string {
  return usdmicro ? String(Math.floor(usdmicro / 1000)) : "";
}

export const EditApiKeyDialog: FC<Props> = ({
  apiKey,
  isUpdating,
  onUpdate,
  onClose,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [name, setName] = useState(apiKey.name);
  const [daily, setDaily] = useState(() =>
    toInputTokens(apiKey.daily_limit_usdmicro),
  );
  const [monthly, setMonthly] = useState(() =>
    toInputTokens(apiKey.monthly_limit_usdmicro),
  );
  const [failed, setFailed] = useState(false);

  const dailyLimit = parseLimit(daily);
  const monthlyLimit = parseLimit(monthly);
  const pairConflict = isDailyAboveMonthly(dailyLimit, monthlyLimit);
  const canSubmit =
    name.trim() !== "" &&
    dailyLimit !== null &&
    monthlyLimit !== null &&
    !pairConflict;
  const invalid = t("pages.profile.apiKeys.invalidLimit");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setFailed(false);
    try {
      await onUpdate({
        uuid: apiKey.uuid,
        name: name.trim(),
        dailyLimit,
        monthlyLimit,
      });
      toast.success(
        t("pages.profile.apiKeys.updateSuccess", { name: name.trim() }),
      );
      onClose();
    } catch {
      setFailed(true);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isUpdating && onClose()}>
      <DialogContent
        closeLabel={isUpdating ? undefined : t("pages.profile.apiKeys.close")}
      >
        <DialogHeader>
          <DialogTitle>
            {t("pages.profile.apiKeys.editTitle", { name: apiKey.name })}
          </DialogTitle>
          <DialogDescription>
            {t("pages.profile.apiKeys.editHint")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(event) => void submit(event)}>
          <DialogBody className="flex flex-col gap-3">
            <Input
              label={t("pages.profile.apiKeys.name")}
              autoComplete="off"
              maxLength={100}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label={t("pages.profile.apiKeys.dailyLimit")}
                inputMode="numeric"
                autoComplete="off"
                value={daily}
                error={dailyLimit === null || pairConflict}
                errorText={
                  dailyLimit === null
                    ? invalid
                    : pairConflict
                      ? t("pages.profile.apiKeys.dailyAboveMonthly")
                      : undefined
                }
                onChange={(e) => setDaily(e.target.value)}
              />
              <Input
                label={t("pages.profile.apiKeys.monthlyLimit")}
                inputMode="numeric"
                autoComplete="off"
                value={monthly}
                error={monthlyLimit === null}
                errorText={monthlyLimit === null ? invalid : undefined}
                onChange={(e) => setMonthly(e.target.value)}
              />
            </div>
            {failed && (
              <Alert variant="destructive" surface="solid" role="alert">
                <AlertDescription>
                  {t("pages.profile.apiKeys.updateFailed")}
                </AlertDescription>
              </Alert>
            )}
          </DialogBody>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              disabled={isUpdating}
              onClick={onClose}
            >
              {t("pages.profile.apiKeys.cancel")}
            </Button>
            <Button
              type="submit"
              variant="brand"
              loading={isUpdating}
              loadingText={t("pages.profile.apiKeys.saving")}
              disabled={!canSubmit || isUpdating}
            >
              {t("pages.profile.apiKeys.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
