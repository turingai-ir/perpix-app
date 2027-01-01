import type { FC, ReactNode } from "react";
import { MessageCircleIcon, RefreshCwIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { EmptyState } from "@perpix/ui/components/empty-state";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

import { useSupportMessages } from "../hooks/support-queries";
import { useMarkRead } from "../hooks/use-mark-read";
import { useSendMessage } from "../hooks/use-send-message";
import { thread } from "../model/chat";
import { Composer } from "./composer";
import { MessageList } from "./message-list";

/** `closed` is shown instead of the composer while support is off here. */
export const SupportChat: FC<{ closed: ReactNode }> = ({ closed }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const history = useSupportMessages();
  const { outgoing, send, retry, discard } = useSendMessage();
  useMarkRead();

  if (history.isPending)
    return <Skeleton className="h-48 w-full rounded-control" />;

  if (!history.data)
    return (
      <EmptyState
        tone="destructive"
        title={t("pages.support.loadError")}
        action={
          <Button variant="tinted" onClick={() => void history.refetch()}>
            <RefreshCwIcon aria-hidden />
            {t("pages.support.retry")}
          </Button>
        }
      />
    );

  const { messages, waiting } = thread(history.data.pages, outgoing);
  const enabled = history.data.pages[0]?.enabled ?? false;

  return (
    <div className="flex flex-1 flex-col justify-between gap-4">
      {messages.length || waiting.length ? (
        <MessageList
          messages={messages}
          waiting={waiting}
          hasOlder={history.hasNextPage}
          isLoadingOlder={history.isFetchingNextPage}
          onLoadOlder={() => void history.fetchNextPage()}
          onRetry={(message) => void retry(message)}
          onDiscard={discard}
        />
      ) : (
        <EmptyState
          icon={<MessageCircleIcon aria-hidden />}
          title={t("pages.support.emptyTitle")}
          description={t("pages.support.emptyDescription")}
        />
      )}
      {enabled ? <Composer onSend={send} /> : closed}
    </div>
  );
};
