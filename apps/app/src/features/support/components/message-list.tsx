import { useEffect, useRef, type FC } from "react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

import type { OutgoingMessage, SupportMessage } from "../model/chat";
import { MessageItem } from "./message-item";
import { OutgoingItem } from "./outgoing-item";

interface MessageListProps {
  messages: SupportMessage[];
  waiting: OutgoingMessage[];
  hasOlder: boolean;
  isLoadingOlder: boolean;
  onLoadOlder: () => void;
  onRetry: (message: OutgoingMessage) => void;
  onDiscard: (clientKey: string) => void;
}

export const MessageList: FC<MessageListProps> = ({
  messages,
  waiting,
  hasOlder,
  isLoadingOlder,
  onLoadOlder,
  onRetry,
  onDiscard,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const end = useRef<HTMLLIElement>(null);
  const newest = waiting.at(-1)?.clientKey ?? messages.at(-1)?.uuid;

  // Follows what is new; reading older ones does not move the page.
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [newest]);

  return (
    <div className="flex flex-col gap-3">
      {hasOlder ? (
        <Button
          variant="plain"
          size="sm"
          className="self-center"
          disabled={isLoadingOlder}
          onClick={onLoadOlder}
        >
          {t("pages.support.older")}
        </Button>
      ) : null}
      <ul
        aria-label={t("pages.support.messages")}
        aria-live="polite"
        className="m-0 flex list-none flex-col gap-3 p-0"
      >
        {messages.map((message) => (
          <MessageItem key={message.uuid} message={message} />
        ))}
        {waiting.map((message) => (
          <OutgoingItem
            key={message.clientKey}
            message={message}
            onRetry={onRetry}
            onDiscard={onDiscard}
          />
        ))}
        {/* Room for the composer, which stays over the end of the chat. */}
        <li ref={end} aria-hidden className="scroll-mb-40" />
      </ul>
    </div>
  );
};
