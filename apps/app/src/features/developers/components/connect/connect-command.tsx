import { type FC, useState } from "react";

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import {
  detectTerminal,
  type Terminal,
  type ToolId,
  TOOLS,
} from "../../model/tools";
import { CopyButton } from "../copy-button";
import { CommandBlock } from "./command-block";

const TERMINAL_LABEL_KEYS: Record<Terminal, string> = {
  bash: "pages.developers.connect.shellUnix",
  powershell: "pages.developers.connect.shellWindows",
};

interface Props {
  tool: ToolId;
  apiKey: string;
  model: string;
  fastModel: string;
  onCopied: () => void;
}

/** The one thing to paste (or the few fields to fill in), with the real key already in it. */
export const ConnectCommand: FC<Props> = ({
  tool,
  apiKey,
  model,
  fastModel,
  onCopied,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [terminal, setTerminal] = useState<Terminal>(detectTerminal);
  const { terminals, setup } = TOOLS[tool];
  const result = setup({ apiKey, model, fastModel, terminal });
  const copyLabels = {
    label: t("pages.developers.connect.copyValue"),
    copiedLabel: t("pages.developers.connect.copied"),
  };

  if (result.kind === "fields") {
    return (
      <dl className="flex flex-col gap-2">
        {result.fields.map((field) => (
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

  return (
    <div className="flex flex-col gap-3">
      {terminals.length > 1 && (
        <ToggleGroup
          className="self-start"
          size="sm"
          aria-label={t("pages.developers.connect.shellLabel")}
          value={[terminal]}
          onValueChange={(value) => {
            if (value[0]) setTerminal(value[0] as Terminal);
          }}
        >
          {terminals.map((kind) => (
            <ToggleGroupItem key={kind} value={kind}>
              {t(TERMINAL_LABEL_KEYS[kind])}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <CommandBlock text={result.text} onCopy={onCopied} />
      <CopyButton
        value={result.text}
        label={t("pages.developers.connect.copyCommand")}
        copiedLabel={copyLabels.copiedLabel}
        variant="tinted"
        size="lg"
        onCopied={onCopied}
      />
      {result.relaunch && (
        <Typography variant="footnote" tone="muted">
          {t("pages.developers.connect.relaunch")}{" "}
          <code
            dir="ltr"
            className="rounded-control bg-muted px-2 break-all select-all"
          >
            {result.relaunch}
          </code>
        </Typography>
      )}
    </div>
  );
};
