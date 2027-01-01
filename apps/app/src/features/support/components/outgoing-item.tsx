import type { FC } from "react";
import { RefreshCwIcon, XIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

import { useObjectUrl } from "../hooks/use-object-url";
import type { OutgoingMessage } from "../model/chat";
import { Bubble, BubbleText } from "./bubble";

interface OutgoingItemProps {
  message: OutgoingMessage;
  onRetry: (message: OutgoingMessage) => void;
  onDiscard: (clientKey: string) => void;
}

export const OutgoingItem: FC<OutgoingItemProps> = ({
  message,
  onRetry,
  onDiscard,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const photo = useObjectUrl(message.photo);

  const footer = message.failed ? (
    <div role="alert" className="flex flex-wrap items-center gap-1">
      <span className="text-destructive">{t("pages.support.notSent")}</span>
      <Button variant="plain" size="sm" onClick={() => onRetry(message)}>
        <RefreshCwIcon aria-hidden />
        {t("pages.support.retry")}
      </Button>
      <Button
        variant="plain"
        size="icon-sm"
        aria-label={t("pages.support.discard")}
        onClick={() => onDiscard(message.clientKey)}
      >
        <XIcon aria-hidden />
      </Button>
    </div>
  ) : (
    t("pages.support.sending")
  );

  return (
    <Bubble mine author={t("pages.support.you")} footer={footer}>
      {photo ? (
        <img
          src={photo}
          alt={t("pages.support.photo")}
          className="max-h-72 max-w-full rounded-control object-contain"
        />
      ) : null}
      <BubbleText text={message.text} />
    </Bubble>
  );
};
