import { memo, useCallback, useMemo, type FC } from "react";

import { useDashboard } from "../hooks/use-dashboard";
import { DashboardFiles } from "./dashboard-files";
import { DashboardHeroHeader } from "./dashboard-hero-header";
import { DashboardResume } from "./dashboard-resume";
import { DashboardWorkspaces } from "./dashboard-workspaces";

const EMPTY_PREVIEWS: Record<
  string,
  { preview_url?: string; download_url?: string }
> = {};

const AUDIO_EXT_RE = /\.(mp3|wav|ogg|m4a|aac)$/i;

const MemoHeroHeader = memo(DashboardHeroHeader);
const MemoWorkspaces = memo(DashboardWorkspaces);
const MemoFiles = memo(DashboardFiles);

export const DashboardPage: FC = () => {
  const { pageRef, isOnline, account, content } = useDashboard();
  const { filesState } = content;

  const refetchFiles = useCallback(
    () => void filesState.refetch(),
    [filesState],
  );

  const isUserLoading = account.userState.isPending && !account.user;
  const isWalletLoading = account.walletState.isPending && !account.wallet;
  const isSubscriptionLoading =
    account.subscriptionState.isPending && !account.subscription;
  const lastStatus =
    content.tasks[0]?.messages[content.tasks[0].messages.length - 1]
      ?.task_status;
  const isWorking = lastStatus === "PENDING" || lastStatus === "IN_PROGRESS";

  // Keep only real visual outputs (images & videos) out of intermediate audio files.
  const visualFiles = useMemo(
    () =>
      content.files.filter(
        (file) =>
          !file.content_type?.startsWith("audio/") &&
          !AUDIO_EXT_RE.test(file.file_name ?? ""),
      ),
    [content.files],
  );

  return (
    <div
      ref={pageRef}
      className="relative isolate min-h-full w-full overflow-clip text-foreground"
      data-dashboard-page
    >
      <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-8 sm:gap-6 sm:px-6 sm:py-8">
        <MemoHeroHeader
          user={account.user}
          wallet={account.wallet}
          subscription={account.subscription}
          captionSubscription={account.captionSubscription}
          tasks={content.tasks}
          files={visualFiles}
          isOnline={isOnline}
          isUserLoading={isUserLoading}
          isWalletLoading={isWalletLoading}
          isSubscriptionLoading={isSubscriptionLoading}
          isWorking={isWorking}
        />

        <MemoWorkspaces
          wallet={account.wallet}
          captionSubscription={account.captionSubscription}
          isWalletLoading={isWalletLoading}
          isSubscriptionLoading={isSubscriptionLoading}
        />

        <DashboardResume task={content.tasks[0]} />

        {(visualFiles.length > 0 ||
          content.filesState.isPending ||
          content.filesState.isError) && (
          <MemoFiles
            files={visualFiles}
            isLoading={content.filesState.isPending}
            isError={content.filesState.isError}
            onRetry={refetchFiles}
            previews={content.previewsState.data ?? EMPTY_PREVIEWS}
          />
        )}
      </div>
    </div>
  );
};
