import { type FC, useState } from "react";

import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useGatewayModels } from "../../hooks/use-gateway-models";
import { cheapestModelId, FALLBACK_MODEL } from "../../model/models";
import { detectTerminal, TOOLS } from "../../model/tools";
import { CommandBlock } from "../connect/command-block";

/** The very command a member gets, with a stand-in key: nothing to copy, since it would not work. */
export const SetupPreview: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [terminal] = useState(detectTerminal);
  const models = useGatewayModels().data ?? [];
  const model = models[0]?.public_id ?? FALLBACK_MODEL;
  const setup = TOOLS["claude-code"].setup({
    apiKey: "ppx_live_…",
    model,
    fastModel: cheapestModelId(models) ?? model,
    terminal,
  });
  if (setup.kind !== "text") return null;

  return (
    <Card variant="flat" className="flex flex-col gap-3">
      <Typography variant="headline" weight="semibold" render={<h3 />}>
        {t("pages.developers.public.previewTitle")}
      </Typography>
      <Typography variant="footnote" tone="muted">
        {t("pages.developers.public.previewHint")}
      </Typography>
      <CommandBlock text={setup.text} />
    </Card>
  );
};
