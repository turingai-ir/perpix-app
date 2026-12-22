import { useMemo, useState, type FC } from "react";
import {
  CircleCheckIcon,
  FileCodeIcon,
  KeyRoundIcon,
  PlugIcon,
  TriangleAlertIcon,
} from "@animateicons/react/lucide";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@perpix/ui/components/accordion";
import { Badge } from "@perpix/ui/components/badge";
import { Card } from "@perpix/ui/components/card";
import { Chip } from "@perpix/ui/components/chip";
import { Input } from "@perpix/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@perpix/ui/components/select";
import { Typography } from "@perpix/ui/components/typography";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import {
  buildToolSnippet,
  buildVerifySnippet,
  detectShell,
  GATEWAY_BASE_URL,
  getToolOption,
  OPENAI_BASE_URL,
  resolveShellForTool,
  TOOL_SNIPPET_OPTIONS,
  type ShellKind,
  type ToolSnippetId,
  type ToolSnippetOption,
} from "../model/snippets";
import { CopyButton } from "./copy-button";
import { ToolIcon } from "./tool-icon";

interface QuickstartWorkbenchProps {
  models: string[];
  selectedModel?: string;
}

const TOOL_STEPS: Record<ToolSnippetId, readonly string[]> = {
  "claude-code": ["step1", "step2", "step3"],
  codex: ["step1", "step2", "step3"],
  cursor: ["step1", "step2", "step3"],
  cline: ["step1", "step2", "step3"],
  opencode: ["step1", "step2", "step3"],
  goose: ["step1", "step2", "step3"],
  generic: ["step1", "step2", "step3"],
  curl: ["step1", "step2"],
  "anthropic-sdk": ["step1", "step2"],
  "openai-sdk": ["step1", "step2"],
};

const TOOL_TIPS: Partial<Record<ToolSnippetId, readonly string[]>> = {
  "claude-code": ["tip1", "tip2"],
  codex: ["tip1", "tip2"],
  cursor: ["tip1", "tip2"],
  cline: ["tip1", "tip2"],
  opencode: ["tip1", "tip2"],
  goose: ["tip1", "tip2"],
  generic: ["tip1", "tip2"],
  curl: ["tip1"],
};

const AGENT_TOOLS = TOOL_SNIPPET_OPTIONS.filter((t) => t.category === "agent");
const SDK_TOOLS = TOOL_SNIPPET_OPTIONS.filter((t) => t.category === "sdk");

export const QuickstartWorkbench: FC<QuickstartWorkbenchProps> = ({
  models,
  selectedModel,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [tool, setTool] = useState<ToolSnippetId>("claude-code");
  const [shell, setShell] = useState<ShellKind>(detectShell);
  const [modelOverride, setModelOverride] = useState<string | null>(null);
  const [apiKeyPreview, setApiKeyPreview] = useState("");

  const activeTool = getToolOption(tool);
  const effectiveShell = resolveShellForTool(tool, shell);
  const activeModel =
    modelOverride ?? selectedModel ?? models[0] ?? "claude-haiku-5-5";

  const modelChoices = useMemo(() => {
    const unique = new Set<string>();
    if (selectedModel) unique.add(selectedModel);
    for (const m of models) unique.add(m);
    if (unique.size === 0) unique.add(activeModel);
    return Array.from(unique);
  }, [activeModel, models, selectedModel]);

  const snippet = buildToolSnippet(
    tool,
    apiKeyPreview,
    activeModel,
    effectiveShell,
  );
  const verifySnippet = buildVerifySnippet(apiKeyPreview, effectiveShell);
  // A terminal command creates its own file, so a path is only worth showing for settings the user edits.
  const configPath =
    effectiveShell === "config" ? activeTool.configPath : undefined;
  const snippetTitle =
    effectiveShell === "config"
      ? (configPath ?? t("pages.developers.quickstart.snippetHeaderConfig"))
      : t("pages.developers.quickstart.snippetHeaderTerminal");
  const showShellPicker = activeTool.shells.length > 1;
  const steps = TOOL_STEPS[tool];
  const tips = TOOL_TIPS[tool];

  const shellLabel = (kind: ShellKind) => {
    if (kind === "powershell")
      return t("pages.developers.quickstart.shellPowerShell");
    if (kind === "config") return t("pages.developers.quickstart.shellConfig");
    return t("pages.developers.quickstart.shellBash");
  };

  const renderToolTile = (option: ToolSnippetOption) => {
    const isActive = option.id === tool;
    return (
      <button
        key={option.id}
        type="button"
        aria-pressed={isActive}
        onClick={() => setTool(option.id)}
        className={cn(
          "flex pressable items-start gap-3 rounded-control border p-3 text-start focus-ring transition-colors",
          isActive
            ? "border-primary/60 bg-primary/10"
            : "border-border/60 bg-muted/35 hover-capable:hover:border-primary/30 hover-capable:hover:bg-muted/60",
        )}
      >
        <ToolIcon tool={option.id} active={isActive} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <Typography
                variant="footnote"
                weight="semibold"
                className="truncate"
              >
                {option.label}
              </Typography>
              <Badge variant={isActive ? "tinted" : "subtle"} size="sm">
                {option.kindLabel}
              </Badge>
            </div>
            {isActive && (
              <CircleCheckIcon
                aria-hidden={true}
                className="size-4 shrink-0 text-primary"
              />
            )}
          </div>
          <Typography
            variant="caption"
            tone="muted"
            className="line-clamp-1 leading-snug"
          >
            {t(`pages.developers.quickstart.tools.${option.id}.short`)}
          </Typography>
        </div>
      </button>
    );
  };

  return (
    <Card
      id="quickstart-snippet"
      variant="flat"
      padding="default"
      className="flex scroll-mt-20 flex-col gap-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Typography variant="title-3" weight="semibold">
            {t("pages.developers.quickstart.title")}
          </Typography>
          <Typography variant="footnote" tone="muted">
            {t("pages.developers.quickstart.snippetHintPrefix")}{" "}
            <code
              dir="ltr"
              className="rounded bg-muted px-1.5 py-0.5 text-caption"
            >
              &lt;YOUR_PERPIX_API_KEY&gt;
            </code>{" "}
            {t("pages.developers.quickstart.snippetHintSuffix")}
          </Typography>
        </div>
        <CopyButton
          value={snippet}
          label={t("pages.developers.quickstart.copyCode")}
          copiedLabel={t("pages.developers.quickstart.copiedCode")}
          variant="tinted"
        />
      </div>

      {/* Grouped tool picker */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Typography variant="caption" weight="medium" tone="muted">
            {t("pages.developers.quickstart.groupAgents")}
          </Typography>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {AGENT_TOOLS.map(renderToolTile)}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Typography variant="caption" weight="medium" tone="muted">
            {t("pages.developers.quickstart.groupSdks")}
          </Typography>
          <div className="grid gap-2 sm:grid-cols-3">
            {SDK_TOOLS.map(renderToolTile)}
          </div>
        </div>
      </div>

      {/* Live interactive customizers */}
      <div className="grid gap-3 rounded-control border border-border/60 bg-muted/30 p-3 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quickstart-model-select"
            className="text-caption font-medium text-muted-foreground"
          >
            {t("pages.developers.quickstart.modelPickerLabel")}
          </label>
          <Select
            value={activeModel}
            onValueChange={(value) => {
              if (value) setModelOverride(value);
            }}
          >
            <SelectTrigger id="quickstart-model-select" dir="ltr">
              <SelectValue
                placeholder={t(
                  "pages.developers.quickstart.modelPickerPlaceholder",
                )}
              />
            </SelectTrigger>
            <SelectContent>
              {modelChoices.map((modelId) => (
                <SelectItem key={modelId} value={modelId} dir="ltr">
                  {modelId}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quickstart-key-preview"
            className="text-caption font-medium text-muted-foreground"
          >
            {t("pages.developers.quickstart.apiKeyPreviewLabel")}
          </label>
          <Input
            id="quickstart-key-preview"
            type="password"
            dir="ltr"
            autoComplete="off"
            value={apiKeyPreview}
            onChange={(e) => setApiKeyPreview(e.target.value)}
            placeholder={t(
              "pages.developers.quickstart.apiKeyPreviewPlaceholder",
            )}
            startIcon={<KeyRoundIcon aria-hidden={true} />}
            clearable
            onClear={() => setApiKeyPreview("")}
            showPasswordToggle
            helperText={t("pages.developers.quickstart.apiKeyPreviewHint")}
          />
        </div>
      </div>

      {/* Quick-copy metadata strip */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex items-center justify-between gap-2 rounded-control border border-border/60 bg-muted/35 p-2.5">
          <div className="flex min-w-0 flex-col gap-0.5">
            <Typography variant="caption" tone="muted">
              {t("pages.developers.quickstart.gatewayUrlLabel")}
            </Typography>
            <code
              dir="ltr"
              className="truncate text-caption font-medium select-all"
            >
              {activeTool.baseUrl}
            </code>
          </div>
          <CopyButton
            value={activeTool.baseUrl}
            label={t("pages.developers.quickstart.copyValue")}
            copiedLabel={t("pages.developers.quickstart.copiedCode")}
            variant="outline"
            size="xs"
          />
        </div>

        <div className="flex items-center justify-between gap-2 rounded-control border border-border/60 bg-muted/35 p-2.5">
          <div className="flex min-w-0 flex-col gap-0.5">
            <Typography variant="caption" tone="muted">
              {t("pages.developers.quickstart.modelIdLabel")}
            </Typography>
            <code
              dir="ltr"
              className="truncate text-caption font-medium select-all"
            >
              {activeModel}
            </code>
          </div>
          <CopyButton
            value={activeModel}
            label={t("pages.developers.quickstart.copyValue")}
            copiedLabel={t("pages.developers.quickstart.copiedCode")}
            variant="outline"
            size="xs"
          />
        </div>

        {configPath && (
          <div className="flex items-center justify-between gap-2 rounded-control border border-border/60 bg-muted/35 p-2.5 sm:col-span-2 lg:col-span-1">
            <div className="flex min-w-0 flex-col gap-0.5">
              <Typography variant="caption" tone="muted">
                {t("pages.developers.quickstart.configPathLabel")}
              </Typography>
              <code
                dir="ltr"
                className="truncate text-caption font-medium select-all"
              >
                {configPath}
              </code>
            </div>
            <CopyButton
              value={configPath}
              label={t("pages.developers.quickstart.copyValue")}
              copiedLabel={t("pages.developers.quickstart.copiedCode")}
              variant="outline"
              size="xs"
            />
          </div>
        )}
      </div>

      {/* Selected tool numbered setup steps */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <PlugIcon aria-hidden={true} className="size-4 text-primary" />
          <Typography variant="footnote" weight="semibold">
            {t("pages.developers.quickstart.stepsHeading")} — {activeTool.label}
          </Typography>
        </div>
        <ol className="flex flex-col gap-1.5 ps-1">
          {steps.map((stepKey, idx) => (
            <li key={stepKey} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-caption font-semibold text-primary">
                {idx + 1}
              </span>
              <Typography
                variant="footnote"
                tone="muted"
                className="leading-relaxed"
              >
                {t(`pages.developers.quickstart.tools.${tool}.${stepKey}`)}
              </Typography>
            </li>
          ))}
        </ol>
      </div>

      {/* Shell / format picker + Snippet box */}
      <div className="flex flex-col gap-2">
        {showShellPicker && (
          <div className="flex flex-wrap gap-2">
            {activeTool.shells.map((kind) => (
              <Chip
                key={kind}
                variant={effectiveShell === kind ? "outline" : "flat"}
                size="sm"
                onClick={() => setShell(kind)}
              >
                {shellLabel(kind)}
              </Chip>
            ))}
          </div>
        )}

        <div className="overflow-hidden rounded-control border border-border/60 bg-muted">
          <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-card/50 px-3 py-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <FileCodeIcon
                aria-hidden={true}
                className="size-4 shrink-0 text-muted-foreground"
              />
              <Typography
                variant="caption"
                tone="muted"
                className="truncate"
                dir="auto"
              >
                {snippetTitle}
              </Typography>
            </div>
            <CopyButton
              value={snippet}
              label={t("pages.developers.quickstart.copyValue")}
              copiedLabel={t("pages.developers.quickstart.copiedCode")}
              variant="outline"
              size="xs"
            />
          </div>
          <pre
            dir="ltr"
            className="overflow-x-auto p-4 text-start text-footnote leading-relaxed select-text"
          >
            <code>{snippet}</code>
          </pre>
        </div>
      </div>

      {/* Quick verify strip */}
      {tool !== "curl" && (
        <div className="flex flex-col gap-2 rounded-control border border-border/60 bg-muted/25 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <Typography variant="caption" weight="semibold">
                {t("pages.developers.quickstart.verifyTitle")}
              </Typography>
              <Typography variant="caption" tone="muted">
                {t("pages.developers.quickstart.verifyDesc")}
              </Typography>
            </div>
            <CopyButton
              value={verifySnippet}
              label={t("pages.developers.quickstart.copyValue")}
              copiedLabel={t("pages.developers.quickstart.copiedCode")}
              variant="outline"
              size="xs"
            />
          </div>
          <pre
            dir="ltr"
            className="overflow-x-auto rounded-control border border-border/50 bg-card px-3 py-2 text-start text-caption select-text"
          >
            <code>{verifySnippet}</code>
          </pre>
        </div>
      )}

      {/* Per-tool troubleshooting accordion */}
      {tips && tips.length > 0 && (
        <Accordion
          variant="plain"
          className="rounded-control border border-border/60"
        >
          <AccordionItem value="troubleshooting">
            <AccordionTrigger className="px-3 py-2.5">
              <span className="flex items-center gap-2 text-footnote font-medium">
                <TriangleAlertIcon
                  aria-hidden={true}
                  className="size-4 text-warning"
                />
                <span>
                  {t("pages.developers.quickstart.troubleshootingTitle")}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-3 pb-3">
              <ul className="flex list-disc flex-col gap-1.5 ps-4 text-footnote text-muted-foreground">
                {tips.map((tipKey) => (
                  <li key={tipKey} className="leading-relaxed">
                    {t(`pages.developers.quickstart.tools.${tool}.${tipKey}`)}
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}

      {/* Manual SDK base URLs toggle */}
      <details className="group border-t border-border/60 pt-3">
        <summary className="cursor-pointer list-none text-footnote font-medium text-muted-foreground transition-colors hover:text-foreground">
          {t("pages.developers.quickstart.manualUrlsToggle")}
        </summary>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-1.5 rounded-control border border-border/60 bg-muted/35 p-3">
            <Typography variant="caption" tone="muted">
              {t("pages.developers.quickstart.anthropicUrlLabel")}
            </Typography>
            <div className="flex items-center justify-between gap-2">
              <code
                dir="ltr"
                className="min-w-0 truncate rounded bg-card px-2 py-1 text-caption select-all"
              >
                {GATEWAY_BASE_URL}
              </code>
              <CopyButton
                value={GATEWAY_BASE_URL}
                label={t("pages.developers.quickstart.copyValue")}
                copiedLabel={t("pages.developers.quickstart.copiedCode")}
                variant="outline"
                size="xs"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5 rounded-control border border-border/60 bg-muted/35 p-3">
            <Typography variant="caption" tone="muted">
              {t("pages.developers.quickstart.openaiUrlLabel")}
            </Typography>
            <div className="flex items-center justify-between gap-2">
              <code
                dir="ltr"
                className="min-w-0 truncate rounded bg-card px-2 py-1 text-caption select-all"
              >
                {OPENAI_BASE_URL}
              </code>
              <CopyButton
                value={OPENAI_BASE_URL}
                label={t("pages.developers.quickstart.copyValue")}
                copiedLabel={t("pages.developers.quickstart.copiedCode")}
                variant="outline"
                size="xs"
              />
            </div>
          </div>
        </div>
      </details>
    </Card>
  );
};
