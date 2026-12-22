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
import { useGatewayModels } from "../hooks/use-gateway-models";
import type { NewApiKey } from "../hooks/use-api-keys";
import { isDailyAboveMonthly, parseLimit } from "../model/limits";
import {
  DEFAULT_KEY_EXPIRY_DAYS,
  KEY_EXPIRY_OPTIONS,
  KEY_PRESETS,
} from "../model/presets";
import {
  buildToolSnippet,
  detectShell,
  getToolOption,
  resolveShellForTool,
  type ShellKind,
  TOOL_SNIPPET_OPTIONS,
  type ToolSnippetId,
} from "../model/snippets";
import { CopyButton } from "./copy-button";

const SHELL_LABEL_KEYS: Record<ShellKind, string> = {
  bash: "pages.developers.quickstart.shellBash",
  powershell: "pages.developers.quickstart.shellPowerShell",
  config: "pages.developers.quickstart.shellConfig",
};

const SCOPE_GROUPS: readonly {
  id: string;
  labelKey: string;
  scopes: readonly SchemaMachineScope[];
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
  },
  {
    id: "files",
    labelKey: "pages.developers.scopes.files",
    scopes: ["file_manager:read", "file_manager:write"],
  },
  {
    id: "registry",
    labelKey: "pages.developers.scopes.registry",
    scopes: ["ai_registry:read"],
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
  const [shell, setShell] = useState<ShellKind>(detectShell);
  const defaultModel = useGatewayModels().data?.[0];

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

  const snippetShells = getToolOption(snippetTool).shells;
  const snippet = secret ? buildToolSnippet(
        snippetTool,
        secret,
        defaultModel?.public_id ?? defaultModel?.name,
        shell,
      )
    : "";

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

                <div className="flex flex-col gap-3 border-t border-border/60 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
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
                    {TOOL_SNIPPET_OPTIONS.map((tool) => (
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
                  {snippetShells.length > 1 && (
                    <ChipGroup className="flex-wrap gap-2">
                      {snippetShells.map((kind) => (
                        <Chip
                          key={kind}
                          variant={
                            resolveShellForTool(snippetTool, shell) === kind
                              ? "outline"
                              : "flat"
                          }
                          size="sm"
                          onClick={() => setShell(kind)}
                        >
                          {t(SHELL_LABEL_KEYS[kind])}
                        </Chip>
                      ))}
                    </ChipGroup>
                  )}
                  <pre
                    dir="ltr"
                    onCopy={() => setHasCopied(true)}
                    className="overflow-x-auto rounded-control border border-border/60 bg-muted p-3 text-start text-caption leading-relaxed select-text"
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
                <section className="flex flex-col gap-2">
                  <Typography
                    variant="footnote"
                    weight="medium"
                    tone="default"
                    className="ps-1"
                  >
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
                </section>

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

                <section className="flex flex-col gap-3 rounded-card border border-border/60 bg-muted/35 p-inset">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label={t("pages.profile.apiKeys.dailyLimit")}
                      dir="ltr"
                      inputMode="numeric"
                      enterKeyHint="next"
                      autoComplete="off"
                      className="text-start tabular-nums"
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
                      dir="ltr"
                      inputMode="numeric"
                      enterKeyHint="done"
                      autoComplete="off"
                      className="text-start tabular-nums"
                      value={monthly}
                      error={monthlyLimit === null}
                      errorText={monthlyLimit === null ? invalid : undefined}
                      onChange={(e) => setMonthly(e.target.value)}
                    />
                  </div>
                  <Typography
                    variant="caption"
                    tone="muted"
                    className="leading-relaxed"
                  >
                    {t("pages.profile.apiKeys.limitsHint")}
                  </Typography>
                </section>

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
                        variant={expiresInDays === days ? "tinted" : "flat"}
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
                          variant={active ? "tinted" : "flat"}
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
                </section>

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
