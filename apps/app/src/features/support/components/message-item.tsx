import type { FC } from "react";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

import type { SupportMessage } from "../model/chat";
import { Bubble, BubbleText } from "./bubble";
import { MessagePhoto } from "./message-photo";

const TIME = new Intl.DateTimeFormat("fa-IR", {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const MessageItem: FC<{ message: SupportMessage }> = ({ message }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const mine = message.sender === "user";

  return (
    <Bubble
      mine={mine}
      author={t(mine ? "pages.support.you" : "pages.support.team")}
      footer={
        <time dateTime={message.created_at}>
          {TIME.format(new Date(message.created_at))}
        </time>
      }
    >
      <MessagePhoto message={message} />
      <BubbleText text={message.text} />
    </Bubble>
  );
};
