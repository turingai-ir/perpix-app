import { useState, type FC } from "react";
import { Link } from "react-router";
import {
  ActivityIcon,
  CircleCheckIcon,
  CpuIcon,
  LockKeyholeIcon,
  PlusIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
} from "@animateicons/react/lucide";

import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button, buttonVariants } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Chip, ChipGroup } from "@perpix/ui/components/chip";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useGatewayModels } from "../hooks/use-gateway-models";
import {
  buildToolSnippet,
  GATEWAY_BASE_URL,
  IS_GATEWAY_URL_CONFIGURED,
  OPENAI_BASE_URL,
  TOOL_SNIPPET_OPTIONS,
  type ShellKind,
  type ToolSnippetId,
} from "../model/snippets";
import { CopyButton } from "./copy-button";

interface Props {
  selectedModel?: string;
  hasActiveKeys: boolean;
  hasAnyRequest: boolean;
  onCreateKey: () => void;
  modelsHref?: string;
  usageHref?: string;
}

export const QuickstartPanel: FC<Props> = ({
  selectedModel,
  hasActiveKeys,
  hasAnyRequest,
  onCreateKey,
  modelsHref = APP_ROUTES_KEY.developers.models.path,
  usageHref = APP_ROUTES_KEY.developers.usage.path,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const modelsLinkClass = buttonVariants({ variant: "outline", size: "sm" });
  const modelsLinkContent = (
    <>
      <CpuIcon aria-hidden="true" className="size-4" />
      <span>{t("pages.developers.quickstart.modelsLink")}</span>
    </>
  );
  const modelsQuery = useGatewayModels();
  const [tool, setTool] = useState<ToolSnippetId>("claude-code");
  const [shell, setShell] = useState<ShellKind>("bash");

  const defaultModel = selectedModel ?? modelsQuery.data?.[0]?.name;
  const effectiveShell =
    shell === "config" && tool !== "claude-code" ? "bash" : shell;
  const snippet = buildToolSnippet(
    tool,
    undefined,
    defaultModel,
    effectiveShell,
  );
  const showShellPicker =
    tool === "claude-code" ||
    tool === "codex" ||
    tool === "cursor" ||
    tool === "curl";

  return (
    <div className="flex flex-col gap-5">
      {!IS_GATEWAY_URL_CONFIGURED && (
        <Alert variant="warning" surface="solid">
          <AlertDescription>
            {t("pages.developers.quickstart.urlUnsetNotice")}
          </AlertDescription>
        </Alert>
      )}

      {hasActiveKeys && (
        <Alert
          variant={hasAnyRequest ? "success" : "info"}
          surface="solid"
          icon={
            hasAnyRequest ? <CircleCheckIcon aria-hidden="true" /> : undefined
          }
        >
          <AlertDescription>
            {hasAnyRequest
              ? t("pages.developers.quickstart.firstCallReceived")
              : `${t("pages.developers.quickstart.waitingFirstCall")} ${t("pages.developers.quickstart.firstCallHint")}`}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <Card variant="flat" padding="default" className="flex flex-col gap-2">
          <Typography variant="footnote" tone="muted">
            {t("pages.developers.quickstart.anthropicUrlLabel")}
          </Typography>
          <div className="flex items-center justify-between gap-2">
            <code
              dir="ltr"
              className="min-w-0 truncate rounded-control bg-muted px-3 py-2 text-footnote select-all"
            >
              {GATEWAY_BASE_URL}
            </code>
            <CopyButton
              value={GATEWAY_BASE_URL}
              label={t("pages.developers.quickstart.copyCode")}
              copiedLabel={t("pages.developers.quickstart.copiedCode")}
              variant="outline"
            />
          </div>
        </Card>
        <Card variant="flat" padding="default" className="flex flex-col gap-2">
          <Typography variant="footnote" tone="muted">
            {t("pages.developers.quickstart.openaiUrlLabel")}
          </Typography>
          <div className="flex items-center justify-between gap-2">
            <code
              dir="ltr"
              className="min-w-0 truncate rounded-control bg-muted px-3 py-2 text-footnote select-all"
            >
              {OPENAI_BASE_URL}
            </code>
            <CopyButton
              value={OPENAI_BASE_URL}
              label={t("pages.developers.quickstart.copyCode")}
              copiedLabel={t("pages.developers.quickstart.copiedCode")}
              variant="outline"
            />
          </div>
        </Card>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Card variant="flat" padding="default" className="flex flex-col gap-3">
          <Typography variant="headline" weight="semibold">
            {t("pages.developers.quickstart.step1Title")}
          </Typography>
          <Typography variant="subhead" tone="muted" className="flex-1">
            {t("pages.developers.quickstart.step1Desc")}
          </Typography>
          <Button variant="tinted" size="sm" onClick={onCreateKey}>
            <PlusIcon aria-hidden="true" className="size-4" />
            <span>{t("pages.developers.quickstart.step1Cta")}</span>
          </Button>
        </Card>
        <Card variant="flat" padding="default" className="flex flex-col gap-3">
          <Typography variant="headline" weight="semibold">
            {t("pages.developers.quickstart.step2Title")}
          </Typography>
          <Typography variant="subhead" tone="muted" className="flex-1">
            {t("pages.developers.quickstart.step2Desc")}
          </Typography>
          {modelsHref.startsWith("#") ? (
            <a href={modelsHref} className={modelsLinkClass}>
              {modelsLinkContent}
            </a>
          ) : (
            <Link to={modelsHref} className={modelsLinkClass}>
              {modelsLinkContent}
            </Link>
          )}
        </Card>
        <Card variant="flat" padding="default" className="flex flex-col gap-3">
          <Typography variant="headline" weight="semibold">
            {t("pages.developers.quickstart.step3Title")}
          </Typography>
          <Typography variant="subhead" tone="muted" className="flex-1">
            {t("pages.developers.quickstart.step3Desc")}
          </Typography>
          <Button variant="outline" size="sm" render={<Link to={usageHref} />}>
            <ActivityIcon aria-hidden="true" className="size-4" />
            <span>{t("pages.developers.quickstart.step3Cta")}</span>
          </Button>
        </Card>
      </div>

      <Card variant="flat" padding="default" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Typography variant="title-3" weight="semibold">
            {t("pages.developers.quickstart.title")}
          </Typography>
          <CopyButton
            value={snippet}
            label={t("pages.developers.quickstart.copyCode")}
            copiedLabel={t("pages.developers.quickstart.copiedCode")}
            variant="outline"
          />
        </div>
        <ChipGroup className="flex-wrap gap-2">
          {TOOL_SNIPPET_OPTIONS.map((option) => (
            <Chip
              key={option.id}
              variant={tool === option.id ? "tinted" : "flat"}
              size="sm"
              onClick={() => setTool(option.id)}
            >
              {option.label}
            </Chip>
          ))}
        </ChipGroup>
        {showShellPicker && (
          <div className="flex flex-wrap gap-2">
            <Chip
              variant={effectiveShell === "bash" ? "outline" : "flat"}
              size="sm"
              onClick={() => setShell("bash")}
            >
              {t("pages.developers.quickstart.shellBash")}
            </Chip>
            <Chip
              variant={effectiveShell === "powershell" ? "outline" : "flat"}
              size="sm"
              onClick={() => setShell("powershell")}
            >
              {t("pages.developers.quickstart.shellPowerShell")}
            </Chip>
            {tool === "claude-code" && (
              <Chip
                variant={effectiveShell === "config" ? "outline" : "flat"}
                size="sm"
                onClick={() => setShell("config")}
              >
                {t("pages.developers.quickstart.shellConfig")}
              </Chip>
            )}
          </div>
        )}
        <pre
          dir="ltr"
          className="overflow-x-auto rounded-control bg-muted p-4 text-footnote leading-relaxed select-text"
        >
          <code>{snippet}</code>
        </pre>
      </Card>

      <div className="grid gap-3 md:grid-cols-3">
        <Card variant="flat" padding="default" className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-primary">
            <LockKeyholeIcon aria-hidden="true" className="size-4 shrink-0" />
            <Typography variant="subhead" weight="semibold">
              {t("pages.developers.quickstart.trustNoPromptTitle")}
            </Typography>
          </div>
          <Typography variant="footnote" tone="muted">
            {t("pages.developers.quickstart.trustNoPromptDesc")}
          </Typography>
        </Card>
        <Card variant="flat" padding="default" className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-success">
            <ShieldCheckIcon aria-hidden="true" className="size-4 shrink-0" />
            <Typography variant="subhead" weight="semibold">
              {t("pages.developers.quickstart.trustZeroChargeTitle")}
            </Typography>
          </div>
          <Typography variant="footnote" tone="muted">
            {t("pages.developers.quickstart.trustZeroChargeDesc")}
          </Typography>
        </Card>
        <Card variant="flat" padding="default" className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-primary">
            <RefreshCwIcon aria-hidden="true" className="size-4 shrink-0" />
            <Typography variant="subhead" weight="semibold">
              {t("pages.developers.quickstart.trustFailoverTitle")}
            </Typography>
          </div>
          <Typography variant="footnote" tone="muted">
            {t("pages.developers.quickstart.trustFailoverDesc")}
          </Typography>
        </Card>
      </div>
    </div>
  );
};
