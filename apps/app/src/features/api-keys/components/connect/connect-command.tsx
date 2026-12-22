import { type FC, useState } from "react";

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import {
  connectShells,
  relaunchCommand,
  setupFields,
} from "../../model/connect-tools";
import {
  buildToolSnippet,
  detectShell,
  resolveShellForTool,
  type ShellKind,
  type ToolSnippetId,
} from "../../model/snippets";
import { CopyButton } from "../copy-button";

const SHELL_LABEL_KEYS: Record<ShellKind, string> = {
  bash: "pages.developers.connect.shellUnix",
  powershell: "pages.developers.connect.shellWindows",
  config: "pages.developers.quickstart.shellConfig",
};

interface Props {
  tool: ToolSnippetId;
  apiKey: string;
  model: string;
  onCopied: () => void;
}

/** The one thing to paste (or the few fields to fill in), with the real key already in it. */
export const ConnectCommand: FC<Props> = ({
  tool,
  apiKey,
  model,
  onCopied,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [picked, setPicked] = useState<ShellKind>(detectShell);
  const shell = resolveShellForTool(tool, picked);
  const shells = connectShells(tool);
  const fields = setupFields(tool, apiKey, model);
  const copyLabels = {
    label: t("pages.developers.quickstart.copyValue"),
    copiedLabel: t("pages.developers.quickstart.copiedCode"),
  };

  if (fields) {
    return (
      <dl className="flex flex-col gap-2">
        {fields.map((field) => (
          <div
            key={field.label}
            className="flex items-center justify-between gap-3 rounded-control border border-border/60 bg-muted p-3"
          >
            <div className="min-w-0" dir="ltr">
              <dt className="text-caption text-muted-foreground">
                {field.label}
              </dt>
              <dd className="truncate font-mono text-footnote select-all">
                {field.value}
              </dd>
            </div>
            <CopyButton
              {...copyLabels}
              value={field.value}
              aria-label={`${copyLabels.label} ${field.label}`}
              variant="outline"
              onCopied={field.value === apiKey ? onCopied : undefined}
            />
          </div>
        ))}
      </dl>
    );
  }

  const snippet = buildToolSnippet(tool, apiKey, model, shell);
  const relaunch = relaunchCommand(tool, shell);

  return (
    <div className="flex flex-col gap-3">
      {shells.length > 1 && (
        <ToggleGroup
          className="self-start"
          size="sm"
          aria-label={t("pages.developers.connect.shellLabel")}
          value={[shell]}
          onValueChange={(value) => {
            if (value[0]) setPicked(value[0] as ShellKind);
          }}
        >
          {shells.map((kind) => (
            <ToggleGroupItem key={kind} value={kind}>
              {t(SHELL_LABEL_KEYS[kind])}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <pre
        dir="ltr"
        tabIndex={0}
        aria-label={t("pages.developers.connect.commandLabel")}
        onCopy={onCopied}
        className="max-h-60 overflow-auto rounded-control border border-border/60 bg-muted p-3 text-start text-caption leading-relaxed focus-ring select-text"
      >
        <code>{snippet}</code>
      </pre>
      <CopyButton
        value={snippet}
        label={t("pages.developers.quickstart.copyCode")}
        copiedLabel={copyLabels.copiedLabel}
        variant="tinted"
        size="lg"
        onCopied={onCopied}
      />
      {relaunch && (
        <Typography variant="footnote" tone="muted">
          {t("pages.developers.connect.relaunch")}{" "}
          <code
            dir="ltr"
            className="rounded-control bg-muted px-2 break-all select-all"
          >
            {relaunch}
          </code>
        </Typography>
      )}
    </div>
  );
};
