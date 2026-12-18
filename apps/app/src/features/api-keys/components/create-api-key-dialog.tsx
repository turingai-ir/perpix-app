import { type FC, type FormEvent, useState } from "react";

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
import { HttpStatus } from "@/shared/utils";
import {
  FetchHttpError,
  FetchNetworkError,
} from "@/shared/utils/custom-fetch/fetch-errors";
import type { NewApiKey } from "../hooks/use-api-keys";
import { parseLimit } from "../model/limits";

interface Props {
  isCreating: boolean;
  createKey: (key: NewApiKey) => Promise<string>;
  onClose: () => void;
}

/** The inline message for a failed create; none when offline (a toast already says so). */
function createErrorKey(error: unknown) {
  if (error instanceof FetchNetworkError || !navigator.onLine) return null;
  const status =
    error instanceof FetchHttpError ? error.response.status : undefined;
  if (status === HttpStatus.CONFLICT)
    return "pages.profile.apiKeys.createFailedCap";
  if (status === HttpStatus.UPGRADE_REQUIRED)
    return "pages.profile.apiKeys.createFailedPlan";
  return "pages.profile.apiKeys.createFailed";
}

/** Name and limits first; then the new key, which can only be copied now. */
export const CreateApiKeyDialog: FC<Props> = ({
  isCreating,
  createKey,
  onClose,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [name, setName] = useState("");
  const [daily, setDaily] = useState("");
  const [monthly, setMonthly] = useState("");
  const [errorKey, setErrorKey] =
    useState<ReturnType<typeof createErrorKey>>(null);
  const [secret, setSecret] = useState<string | null>(null);

  const dailyLimit = parseLimit(daily);
  const monthlyLimit = parseLimit(monthly);
  const canSubmit =
    name.trim() !== "" && dailyLimit !== null && monthlyLimit !== null;
  const invalid = t("pages.profile.apiKeys.invalidLimit");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setErrorKey(null);
    try {
      setSecret(
        await createKey({ name: name.trim(), dailyLimit, monthlyLimit }),
      );
    } catch (error) {
      setErrorKey(createErrorKey(error));
    }
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(t("pages.profile.apiKeys.copied"));
    } catch {
      toast.error(t("pages.profile.apiKeys.copyFailed"));
    }
  };

  // The key is shown once: only "done" closes it, and a pending create cannot be left.
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !isCreating && !secret && onClose()}
    >
      <DialogContent
        closeLabel={
          isCreating || secret ? undefined : t("pages.profile.apiKeys.close")
        }
      >
        <DialogHeader>
          <DialogTitle>
            {secret
              ? t("pages.profile.apiKeys.createdTitle")
              : t("pages.profile.apiKeys.create")}
          </DialogTitle>
          <DialogDescription>
            {secret
              ? t("pages.profile.apiKeys.createdHint")
              : t("pages.profile.apiKeys.limitsHint")}
          </DialogDescription>
        </DialogHeader>
        {secret ? (
          <>
            <DialogBody>
              <code
                dir="ltr"
                className="block rounded-control bg-muted p-3 text-footnote break-all select-all"
              >
                {secret}
              </code>
            </DialogBody>
            <DialogFooter>
              <Button variant="ghost" onClick={onClose}>
                {t("pages.profile.apiKeys.done")}
              </Button>
              <Button onClick={() => void copy(secret)}>
                {t("pages.profile.apiKeys.copy")}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={(event) => void submit(event)}>
            <DialogBody className="flex flex-col gap-3">
              <Input
                label={t("pages.profile.apiKeys.name")}
                value={name}
                maxLength={100}
                required
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label={t("pages.profile.apiKeys.dailyLimit")}
                inputMode="numeric"
                value={daily}
                error={dailyLimit === null}
                errorText={dailyLimit === null ? invalid : undefined}
                onChange={(e) => setDaily(e.target.value)}
              />
              <Input
                label={t("pages.profile.apiKeys.monthlyLimit")}
                inputMode="numeric"
                value={monthly}
                error={monthlyLimit === null}
                errorText={monthlyLimit === null ? invalid : undefined}
                onChange={(e) => setMonthly(e.target.value)}
              />
              {errorKey && (
                <p role="alert" className="text-footnote text-destructive">
                  {t(errorKey)}
                </p>
              )}
            </DialogBody>
            <DialogFooter>
              <Button type="submit" disabled={!canSubmit || isCreating}>
                {t("pages.profile.apiKeys.create")}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
