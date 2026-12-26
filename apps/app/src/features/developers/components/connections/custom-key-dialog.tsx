import { type FC, type FormEvent, useEffect, useState } from "react";

import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { Chip } from "@perpix/ui/components/chip";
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
import { Typography } from "@perpix/ui/components/typography";
import { usePricingFeature } from "@/features/pricing";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { SchemaMachineScope } from "@/shared/api";
import { createKeyErrorKey } from "../../hooks/create-key-error";
import type { NewApiKey } from "../../hooks/use-api-keys";
import { useLimitFields } from "../../hooks/use-limit-fields";
import { DEFAULT_DAILY_CAP } from "../../model/connect-defaults";
import {
  DEFAULT_KEY_EXPIRY_DAYS,
  KEY_EXPIRY_OPTIONS,
} from "../../model/presets";
import { CopyButton } from "../copy-button";
import { LimitFields } from "./limit-fields";

const SCOPE_GROUPS: readonly {
  id: string;
  labelKey: string;
  scopes: readonly SchemaMachineScope[];
  endpoint?: string;
}[] = [
  {
    id: "llm",
    labelKey: "pages.developers.scopes.llm",
    scopes: ["llm_gateway:write"],
  },
  {
    id: "studio",
    labelKey: "pages.developers.scopes.studio",
    scopes: ["studio:read", "studio:write"],
    endpoint: "POST /api/v1/studio/transcripts",
  },
  {
    id: "aiTask",
    labelKey: "pages.developers.scopes.aiTask",
    scopes: ["ai_task:read", "ai_task:write"],
    endpoint: "POST /api/v1/ai-task/generate",
  },
  {
    id: "files",
    labelKey: "pages.developers.scopes.files",
    scopes: ["file_manager:read", "file_manager:write"],
    endpoint: "POST /api/v1/file-manager/simple-upload",
  },
  {
    id: "registry",
    labelKey: "pages.developers.scopes.registry",
    scopes: ["ai_registry:read"],
    endpoint: "GET /api/v1/ai-registry/models",
  },
];

interface Props {
  isCreating: boolean;
  createKey: (key: NewApiKey) => Promise<{ token: string }>;
  onClose: () => void;
}

/** A key for the user's own code, with a choice of access; the key itself is shown once and guarded against closing. */
export const CustomKeyDialog: FC<Props> = ({
  isCreating,
  createKey,
  onClose,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openPricingFeature } = usePricingFeature();
  const [name, setName] = useState("");
  const limits = useLimitFields({ daily: DEFAULT_DAILY_CAP });
  const [expiresInDays, setExpiresInDays] = useState<number>(
    DEFAULT_KEY_EXPIRY_DAYS,
  );
  const [selectedGroupIds, setSelectedGroupIds] = useState<readonly string[]>([
    "llm",
  ]);
  const [errorKey, setErrorKey] =
    useState<ReturnType<typeof createKeyErrorKey>>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);
  const [confirmingClose, setConfirmingClose] = useState(false);

  const selectedScopes: SchemaMachineScope[] = SCOPE_GROUPS.filter((group) =>
    selectedGroupIds.includes(group.id),
  ).flatMap((group) => group.scopes);
  const canSubmit =
    name.trim() !== "" && selectedScopes.length > 0 && limits.isValid;

  const toggleGroup = (groupId: string) => {
    setSelectedGroupIds((current) => {
      if (current.includes(groupId)) {
        if (current.length === 1) return current;
        return current.filter((id) => id !== groupId);
      }
      return [...current, groupId];
    });
  };

  useEffect(() => {
    if (!secret || hasCopied) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [secret, hasCopied]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setErrorKey(null);
    try {
      const created = await createKey({
        name: name.trim(),
        scopes: selectedScopes,
        dailyLimit: limits.daily ?? undefined,
        monthlyLimit: limits.monthly ?? undefined,
        expiresInDays,
      });
      setSecret(created.token);
    } catch (error) {
      setErrorKey(createKeyErrorKey(error));
    }
  };

  const handleDoneClick = () => {
    if (!hasCopied && !confirmingClose) {
      setConfirmingClose(true);
      return;
    }
    onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !isCreating && !secret && onClose()}
    >
      <DialogContent
        size="lg"
        variant="flat"
        closeLabel={
          isCreating || secret ? undefined : t("pages.profile.apiKeys.close")
        }
        className="gap-4 sm:p-6"
      >
        <DialogHeader className="border-b border-border/60 pb-3 text-start">
          <DialogTitle>
            {secret
              ? t("pages.profile.apiKeys.createdTitle")
              : t("pages.profile.apiKeys.create")}
          </DialogTitle>
          {secret ? (
            <DialogDescription className="text-footnote">
              {t("pages.profile.apiKeys.createdHint")}
            </DialogDescription>
          ) : null}
        </DialogHeader>
        {secret ? (
          <>
            <DialogBody>
              <div className="flex flex-col gap-4 py-1 text-start">
                <code
                  dir="ltr"
                  onCopy={() => setHasCopied(true)}
                  className="block rounded-control border border-border/60 bg-muted p-3 text-start text-footnote break-all select-all"
                >
                  {secret}
                </code>

                {confirmingClose && !hasCopied && (
                  <Alert variant="warning" surface="solid">
                    <AlertDescription>
                      {t("pages.profile.apiKeys.confirmCloseWithoutCopy")}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </DialogBody>
            <DialogFooter className="flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:*:w-auto">
              {confirmingClose && !hasCopied ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setConfirmingClose(false)}
                  >
                    {t("pages.profile.apiKeys.keepOpen")}
                  </Button>
                  <Button variant="destructive" onClick={onClose}>
                    {t("pages.profile.apiKeys.confirmCloseAction")}
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={handleDoneClick}>
                  {t("pages.profile.apiKeys.done")}
                </Button>
              )}
              <CopyButton
                value={secret}
                label={t("pages.profile.apiKeys.copy")}
                copiedLabel={t("pages.profile.apiKeys.copied")}
                toastMessage={t("pages.profile.apiKeys.copiedToast")}
                variant="tinted"
                size="default"
                onCopied={() => {
                  setHasCopied(true);
                  setConfirmingClose(false);
                }}
              />
            </DialogFooter>
          </>
        ) : (
          <form
            onSubmit={(event) => void submit(event)}
            className="flex min-h-0 flex-1 flex-col gap-4"
          >
            <DialogBody>
              <div className="flex flex-col gap-5 py-1 text-start">
                <Input
                  label={t("pages.profile.apiKeys.name")}
                  placeholder={t("pages.profile.apiKeys.namePlaceholder")}
                  autoComplete="off"
                  enterKeyHint="next"
                  value={name}
                  maxLength={100}
                  required
                  onChange={(e) => setName(e.target.value)}
                />

                <LimitFields limits={limits} />

                <section className="flex flex-col gap-2">
                  <Typography
                    variant="footnote"
                    weight="medium"
                    tone="default"
                    className="ps-1"
                  >
                    {t("pages.profile.apiKeys.expiryLabel")}
                  </Typography>
                  <div className="flex flex-wrap gap-2">
                    {KEY_EXPIRY_OPTIONS.map((days) => (
                      <Chip
                        key={days}
                        variant="flat"
                        selected={expiresInDays === days}
                        showCheckIcon={false}
                        size="sm"
                        onClick={() => setExpiresInDays(days)}
                      >
                        {t("pages.profile.apiKeys.expiryOption", { days })}
                      </Chip>
                    ))}
                  </div>
                </section>

                <section className="flex flex-col gap-2">
                  <Typography
                    variant="footnote"
                    weight="medium"
                    tone="default"
                    className="ps-1"
                  >
                    {t("pages.developers.scopes.label")}
                  </Typography>
                  <div className="flex flex-wrap gap-2">
                    {SCOPE_GROUPS.map((group) => {
                      const active = selectedGroupIds.includes(group.id);
                      return (
                        <Chip
                          key={group.id}
                          variant="flat"
                          selected={active}
                          showCheckIcon={false}
                          size="sm"
                          onClick={() => toggleGroup(group.id)}
                        >
                          {t(group.labelKey)}
                        </Chip>
                      );
                    })}
                  </div>
                  <Typography
                    variant="caption"
                    tone="muted"
                    className="ps-1 leading-relaxed"
                  >
                    {t("pages.developers.scopes.planHint")}
                  </Typography>
                  {SCOPE_GROUPS.some(
                    (group) =>
                      selectedGroupIds.includes(group.id) && group.endpoint,
                  ) ? (
                    <div className="flex flex-col gap-1.5 rounded-control border border-border/60 bg-muted/40 p-3 text-caption">
                      <span className="font-medium text-foreground">
                        {t("pages.developers.scopes.endpointsTitle")}
                      </span>
                      <ul className="flex flex-col gap-1">
                        {SCOPE_GROUPS.filter(
                          (group) =>
                            selectedGroupIds.includes(group.id) &&
                            group.endpoint,
                        ).map((group) => (
                          <li
                            key={group.id}
                            className="flex flex-wrap items-center justify-between gap-2"
                          >
                            <span className="text-muted-foreground">
                              {t(group.labelKey)}
                            </span>
                            <code
                              dir="ltr"
                              className="text-foreground tabular-nums"
                            >
                              {group.endpoint}
                            </code>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </section>

                {errorKey && (
                  <Alert variant="destructive" surface="solid" role="alert">
                    <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
                      <span>{t(errorKey)}</span>
                      {errorKey ===
                        "pages.profile.apiKeys.createFailedPlan" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            onClose();
                            openPricingFeature({
                              kind: "core",
                              requiredScopes: selectedScopes,
                            });
                          }}
                        >
                          {t("pages.profile.apiKeys.upgradePlan")}
                        </Button>
                      )}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </DialogBody>
            <DialogFooter className="flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-end sm:*:w-auto">
              <Button
                type="button"
                variant="outline"
                disabled={isCreating}
                onClick={onClose}
              >
                {t("pages.profile.apiKeys.cancel")}
              </Button>
              <Button
                type="submit"
                variant="tinted"
                loading={isCreating}
                loadingText={t("pages.profile.apiKeys.creating")}
                disabled={!canSubmit || isCreating}
                className="sm:min-w-32"
              >
                {t("pages.profile.apiKeys.create")}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
