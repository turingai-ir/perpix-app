import { type FC, type FormEvent, useEffect, useState } from "react";

import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { Chip, ChipGroup } from "@perpix/ui/components/chip";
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
import { HttpStatus } from "@/shared/utils";
import {
  FetchHttpError,
  FetchNetworkError,
} from "@/shared/utils/custom-fetch/fetch-errors";
import type { SchemaMachineScope } from "@/shared/api";
import type { NewApiKey } from "../hooks/use-api-keys";
import { isDailyAboveMonthly, parseLimit } from "../model/limits";
import {
  DEFAULT_KEY_EXPIRY_DAYS,
  KEY_EXPIRY_OPTIONS,
  KEY_PRESETS,
} from "../model/presets";
import {
  buildToolSnippet,
  TOOL_SNIPPET_OPTIONS,
  type ToolSnippetId,
} from "../model/snippets";
import { CopyButton } from "./copy-button";

const SCOPE_GROUPS: readonly {
  id: string;
  labelKey: string;
  scopes: readonly SchemaMachineScope[];
  planGated?: boolean;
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
  },
  {
    id: "aiTask",
    labelKey: "pages.developers.scopes.aiTask",
    scopes: ["ai_task:read", "ai_task:write"],
    planGated: true,
  },
  {
    id: "files",
    labelKey: "pages.developers.scopes.files",
    scopes: ["file_manager:read", "file_manager:write"],
    planGated: true,
  },
  {
    id: "registry",
    labelKey: "pages.developers.scopes.registry",
    scopes: ["ai_registry:read"],
    planGated: true,
  },
];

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

/** Name, preset, expiry & limits first; then the new key + ready snippet, guarded against accidental close. */
export const CreateApiKeyDialog: FC<Props> = ({
  isCreating,
  createKey,
  onClose,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openPricingFeature } = usePricingFeature();
  const [name, setName] = useState("");
  const [daily, setDaily] = useState("");
  const [monthly, setMonthly] = useState("");
  const [expiresInDays, setExpiresInDays] = useState<number>(
    DEFAULT_KEY_EXPIRY_DAYS,
  );
  const [activePreset, setActivePreset] = useState<string>("");
  const [selectedGroupIds, setSelectedGroupIds] = useState<readonly string[]>([
    "llm",
  ]);
  const [errorKey, setErrorKey] =
    useState<ReturnType<typeof createErrorKey>>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);
  const [confirmingClose, setConfirmingClose] = useState(false);
  const [snippetTool, setSnippetTool] = useState<ToolSnippetId>("claude-code");

  const dailyLimit = parseLimit(daily);
  const monthlyLimit = parseLimit(monthly);
  const pairConflict = isDailyAboveMonthly(dailyLimit, monthlyLimit);
  const selectedScopes: SchemaMachineScope[] = SCOPE_GROUPS.filter((group) =>
    selectedGroupIds.includes(group.id),
  ).flatMap((group) => group.scopes);
  const canSubmit =
    name.trim() !== "" &&
    selectedScopes.length > 0 &&
    dailyLimit !== null &&
    monthlyLimit !== null &&
    !pairConflict;
  const invalid = t("pages.profile.apiKeys.invalidLimit");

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

  const applyPreset = (presetId: string) => {
    const preset = KEY_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setActivePreset(preset.id);
    setName(preset.defaultName);
    setDaily(preset.daily);
    setMonthly(preset.monthly);
    setExpiresInDays(preset.expiresInDays);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setErrorKey(null);
    try {
      setSecret(
        await createKey({
          name: name.trim(),
          scopes: selectedScopes,
          dailyLimit,
          monthlyLimit,
          expiresInDays,
        }),
      );
    } catch (error) {
      setErrorKey(createErrorKey(error));
    }
  };

  const handleDoneClick = () => {
    if (!hasCopied && !confirmingClose) {
      setConfirmingClose(true);
      return;
    }
    onClose();
  };

  const snippet = secret ? buildToolSnippet(snippetTool, secret) : "";

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !isCreating && !secret && onClose()}
    >
      <DialogContent
        size="lg"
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
            <DialogBody className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <code
                  dir="ltr"
                  onCopy={() => setHasCopied(true)}
                  className="block rounded-control bg-muted p-3 text-footnote break-all select-all"
                >
                  {secret}
                </code>
              </div>

              <div className="flex flex-col gap-2 border-t border-glass-edge-light pt-3">
                <div className="flex items-center justify-between gap-2">
                  <Typography variant="subhead" weight="semibold">
                    {t("pages.developers.quickstart.snippetForKey")}
                  </Typography>
                  <CopyButton
                    value={snippet}
                    label={t("pages.developers.quickstart.copyCode")}
                    copiedLabel={t("pages.developers.quickstart.copiedCode")}
                    variant="outline"
                    onCopied={() => setHasCopied(true)}
                  />
                </div>
                <ChipGroup className="flex-wrap gap-2">
                  {TOOL_SNIPPET_OPTIONS.slice(0, 4).map((tool) => (
                    <Chip
                      key={tool.id}
                      variant={snippetTool === tool.id ? "tinted" : "flat"}
                      size="sm"
                      onClick={() => setSnippetTool(tool.id)}
                    >
                      {tool.label}
                    </Chip>
                  ))}
                </ChipGroup>
                <pre
                  dir="ltr"
                  onCopy={() => setHasCopied(true)}
                  className="overflow-x-auto rounded-control bg-muted p-3 text-caption leading-relaxed select-text"
                >
                  <code>{snippet}</code>
                </pre>
              </div>

              {confirmingClose && !hasCopied && (
                <Alert variant="warning" surface="solid">
                  <AlertDescription>
                    {t("pages.profile.apiKeys.confirmCloseWithoutCopy")}
                  </AlertDescription>
                </Alert>
              )}
            </DialogBody>
            <DialogFooter className="flex-wrap gap-2">
              {confirmingClose && !hasCopied ? (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => setConfirmingClose(false)}
                  >
                    {t("pages.profile.apiKeys.keepOpen")}
                  </Button>
                  <Button variant="destructive" onClick={onClose}>
                    {t("pages.profile.apiKeys.confirmCloseAction")}
                  </Button>
                </>
              ) : (
                <Button variant="ghost" onClick={handleDoneClick}>
                  {t("pages.profile.apiKeys.done")}
                </Button>
              )}
              <CopyButton
                value={secret}
                label={t("pages.profile.apiKeys.copy")}
                copiedLabel={t("pages.profile.apiKeys.copied")}
                toastMessage={t("pages.profile.apiKeys.copiedToast")}
                variant="brand"
                size="default"
                onCopied={() => {
                  setHasCopied(true);
                  setConfirmingClose(false);
                }}
              />
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={(event) => void submit(event)}>
            <DialogBody className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Typography variant="footnote" tone="muted">
                  {t("pages.developers.presets.label")}
                </Typography>
                <div className="flex flex-wrap gap-2">
                  {KEY_PRESETS.map((preset) => (
                    <Chip
                      key={preset.id}
                      variant={activePreset === preset.id ? "tinted" : "flat"}
                      size="sm"
                      onClick={() => applyPreset(preset.id)}
                    >
                      {t(preset.labelKey)}
                    </Chip>
                  ))}
                </div>
              </div>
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
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label={t("pages.profile.apiKeys.dailyLimit")}
                  inputMode="numeric"
                  enterKeyHint="next"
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
                  enterKeyHint="done"
                  autoComplete="off"
                  value={monthly}
                  error={monthlyLimit === null}
                  errorText={monthlyLimit === null ? invalid : undefined}
                  onChange={(e) => setMonthly(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Typography variant="footnote" tone="muted">
                  {t("pages.profile.apiKeys.expiryLabel")}
                </Typography>
                <div className="flex flex-wrap gap-2">
                  {KEY_EXPIRY_OPTIONS.map((days) => (
                    <Chip
                      key={days}
                      variant={expiresInDays === days ? "tinted" : "flat"}
                      size="sm"
                      onClick={() => setExpiresInDays(days)}
                    >
                      {t("pages.profile.apiKeys.expiryOption", { days })}
                    </Chip>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Typography variant="footnote" tone="muted">
                  {t("pages.developers.scopes.label")}
                </Typography>
                <div className="flex flex-wrap gap-2">
                  {SCOPE_GROUPS.map((group) => {
                    const active = selectedGroupIds.includes(group.id);
                    return (
                      <Chip
                        key={group.id}
                        variant={active ? "tinted" : "flat"}
                        size="sm"
                        onClick={() => toggleGroup(group.id)}
                      >
                        {t(group.labelKey)}
                      </Chip>
                    );
                  })}
                </div>
                {SCOPE_GROUPS.some(
                  (g) => g.planGated && selectedGroupIds.includes(g.id),
                ) && (
                  <Typography variant="caption" tone="muted">
                    {t("pages.developers.scopes.planHint")}
                  </Typography>
                )}
              </div>
              {errorKey && (
                <Alert variant="destructive" surface="solid" role="alert">
                  <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
                    <span>{t(errorKey)}</span>
                    {errorKey === "pages.profile.apiKeys.createFailedPlan" && (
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
            </DialogBody>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                disabled={isCreating}
                onClick={onClose}
              >
                {t("pages.profile.apiKeys.cancel")}
              </Button>
              <Button
                type="submit"
                variant="brand"
                loading={isCreating}
                loadingText={t("pages.profile.apiKeys.creating")}
                disabled={!canSubmit || isCreating}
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
