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
import type { NewApiKey } from "../hooks/use-api-keys";
import { parseLimit } from "../model/limits";

interface Props {
  isCreating: boolean;
  createKey: (key: NewApiKey) => Promise<string>;
  onClose: () => void;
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
  const [failed, setFailed] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);

  const dailyLimit = parseLimit(daily);
  const monthlyLimit = parseLimit(monthly);
  const canSubmit =
    name.trim() !== "" && dailyLimit !== null && monthlyLimit !== null;
  const invalid = t("pages.profile.apiKeys.invalidLimit");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setFailed(false);
    try {
      setSecret(
        await createKey({ name: name.trim(), dailyLimit, monthlyLimit }),
      );
    } catch {
      setFailed(true);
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

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={t("pages.profile.apiKeys.close")}>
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
              {failed && (
                <p role="alert" className="text-footnote text-destructive">
                  {t("pages.profile.apiKeys.createFailed")}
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
