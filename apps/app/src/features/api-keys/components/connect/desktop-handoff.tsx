import type { FC } from "react";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { CopyButton } from "../copy-button";

/** On a phone: carry on where the tool is. The link holds no key; the computer makes its own. */
export const DesktopHandoff: FC<{
  toolLabel: string;
  onStay: () => void;
}> = ({ toolLabel, onStay }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { origin, pathname, search } = window.location;

  return (
    <Card variant="flat" className="flex flex-col gap-block">
      <div className="flex flex-col gap-1">
        <Typography variant="headline" weight="semibold">
          {t("pages.developers.connect.handoffTitle")}
        </Typography>
        <Typography variant="subhead" tone="muted">
          {t("pages.developers.connect.handoffHint", { tool: toolLabel })}
        </Typography>
      </div>
      <CopyButton
        value={`${origin}${pathname}${search}`}
        label={t("pages.developers.connect.handoffCopy")}
        copiedLabel={t("pages.developers.connect.handoffCopied")}
        variant="tinted"
        size="lg"
      />
      <Button variant="ghost" onClick={onStay}>
        {t("pages.developers.connect.handoffStay")}
      </Button>
    </Card>
  );
};
