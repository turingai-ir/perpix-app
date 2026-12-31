import type { FC } from "react";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

export const CommandBlock: FC<{ text: string; onCopy?: () => void }> = ({
  text,
  onCopy,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <pre
      dir="ltr"
      // Scrollable, so it must be reachable by keyboard.
      tabIndex={0}
      aria-label={t("pages.developers.connect.commandLabel")}
      onCopy={onCopy}
      className="max-h-60 overflow-auto rounded-control border border-border/60 bg-muted p-3 text-start text-caption leading-relaxed focus-ring select-text"
    >
      <code>{text}</code>
    </pre>
  );
};
