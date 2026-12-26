import type { FC, ReactNode } from "react";
import { formatTime } from "@/shared/lib/date";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@perpix/ui/components/avatar";
import { Typography } from "@perpix/ui/components/typography";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";
import { MediaPreviewItem } from "./media-preview-item";
import { ChatMessage } from "./chat-message";
import { VideoOutputItem } from "./video-output-item";

type Sender = "agent" | "user";
interface ChatBubbleProps {
  avatar: string | ReactNode;
  message?: string | ReactNode;
  timestamp?: Date;
  sender: Sender;
  images?: (string | ReactNode)[];
  videos?: (string | ReactNode)[];
  status?: string;
  copyMessage?: boolean;
}

export const ChatBubble: FC<ChatBubbleProps> = ({
  avatar,
  message,
  sender,
  timestamp,
  images,
  status,
  copyMessage = false,
  videos,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <div
      className={cn("flex w-full", { "gap-2": !!avatar })}
      style={{
        flexDirection: sender === "agent" ? "row" : "row-reverse",
      }}
    >
      <div className="flex w-full flex-col gap-2">
        {timestamp ? (
          <div>
            <Typography variant="subhead" tone="muted">
              {formatTime(timestamp)}
            </Typography>
          </div>
        ) : null}
        {status === "FAILED" ? (
          <div>
            <Typography variant="subhead" tone="muted">
              {t("common.taskStatus.failed")}
            </Typography>
          </div>
        ) : null}
        {typeof message === "string" ? (
          <ChatMessage
            message={message}
            showCopy={sender === "user" && copyMessage}
          />
        ) : message ? (
          <div className="rounded-xl bg-accent p-3">{message}</div>
        ) : null}
        {images?.length ? (
          <div
            className={
              images.length > 1
                ? "grid w-full grid-cols-2 gap-2"
                : "flex w-full flex-col gap-1"
            }
          >
            {images.map((image, index) => (
              <div key={index} className="h-full w-full">
                {typeof image === "string" ? (
                  <MediaPreviewItem fileId={image} index={index} type="image" />
                ) : (
                  image
                )}
              </div>
            ))}
          </div>
        ) : null}
        {videos?.length ? (
          <div
            className={
              videos.length > 1
                ? "grid w-full grid-cols-2 gap-2"
                : "flex w-full flex-col gap-1"
            }
          >
            {videos.map((video, index) => (
              <div key={index} className="h-full w-full">
                {typeof video === "string" ? (
                  <VideoOutputItem fileId={video} index={index} />
                ) : (
                  video
                )}
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <div className="min-w-fit">
        {typeof avatar === "string" ? (
          <Avatar>
            <AvatarImage src={avatar} />
            <AvatarFallback>P</AvatarFallback>
          </Avatar>
        ) : (
          avatar
        )}
      </div>
    </div>
  );
};

ChatBubble.displayName = "ChatBubble";
