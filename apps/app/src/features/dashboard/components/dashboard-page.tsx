import { memo, useCallback, useState, type FC } from "react";

import { useDashboard } from "../hooks/use-dashboard";
import { useDashboardOnboarding } from "../hooks/use-dashboard-onboarding";
import { DashboardActivity } from "./dashboard-activity";
import { DashboardCreativeCommand } from "./dashboard-creative-command";
import { DashboardFiles } from "./dashboard-files";
import { DashboardHeroHeader } from "./dashboard-hero-header";
import { DashboardModels } from "./dashboard-models";
import { DashboardOnboardingGuide } from "./dashboard-onboarding-guide";
import { DashboardResume } from "./dashboard-resume";

const EMPTY_PREVIEWS: Record<string, { preview_url?: string; download_url?: string }> = {};

const MemoHeroHeader = memo(DashboardHeroHeader);
const MemoCreativeCommand = memo(DashboardCreativeCommand);
const MemoFiles = memo(DashboardFiles);
const MemoModels = memo(DashboardModels);
const MemoActivity = memo(DashboardActivity);

export const DashboardPage: FC = () => {
  const { pageRef, isOnline, account, content } = useDashboard();
  const {
    shouldShow: showOnboarding,
    minimized: onboardingMinimized,
    toggleMinimized,
    dismissOnboarding,
  } = useDashboardOnboarding(account.user);
  const { filesState, modelsState, tasksState } = content;

  const refetchFiles = useCallback(() => void filesState.refetch(), [filesState]);
  const refetchModels = useCallback(() => void modelsState.refetch(), [modelsState]);
  const refetchTasks = useCallback(() => void tasksState.refetch(), [tasksState]);

  const isUserLoading = account.userState.isPending && !account.user;
  const isWalletLoading = account.walletState.isPending && !account.wallet;
  const isSubscriptionLoading =
    account.subscriptionState.isPending && !account.subscription;
  const lastStatus =
    content.tasks[0]?.messages[content.tasks[0].messages.length - 1]
      ?.task_status;
  const isWorking = lastStatus === "PENDING" || lastStatus === "IN_PROGRESS";

  const hasImageTask =
    content.tasks.some((task) => task.task_type === "IMAGE") ||
    content.files.some((file) => file.content_type?.startsWith("image/"));
  const hasVideoTask =
    content.tasks.some((task) => task.task_type === "VIDEO") ||
    content.files.some((file) => file.content_type?.startsWith("video/"));
  const [hasStudioVisited] = useState(() => {
    try {
      return window.localStorage.getItem("perpix:studio-visited") === "1";
    } catch {
      return false;
    }
  });

  return (
    <div
      ref={pageRef}
      className="relative isolate min-h-full w-full overflow-clip text-foreground"
      data-dashboard-page
    >
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-8 sm:gap-5 sm:px-5 sm:py-6">
        <MemoHeroHeader
          user={account.user}
          wallet={account.wallet}
          subscription={account.subscription}
          captionSubscription={account.captionSubscription}
          tasks={content.tasks}
          files={content.files}
          isOnline={isOnline}
          isUserLoading={isUserLoading}
          isWalletLoading={isWalletLoading}
          isSubscriptionLoading={isSubscriptionLoading}
          isWorking={isWorking}
        />

        {showOnboarding && (
          <DashboardOnboardingGuide
            hasImageTask={hasImageTask}
            hasVideoTask={hasVideoTask}
            hasStudioVisited={hasStudioVisited}
            minimized={onboardingMinimized}
            onToggleMinimize={toggleMinimized}
            onDismiss={dismissOnboarding}
          />
        )}

        <div data-dashboard-hero>
          <MemoCreativeCommand mood={isWorking ? "working" : "idle"} />
        </div>

        {/* Active / Latest Task Resume Pill */}
        <DashboardResume task={content.tasks[0]} />

        {/* Recent Creations — only shown when the user has files or is loading/errored. */}
        {(content.files.length > 0 ||
          content.filesState.isPending ||
          content.filesState.isError) && (
          <MemoFiles
            files={content.files}
            isLoading={content.filesState.isPending}
            isError={content.filesState.isError}
            onRetry={refetchFiles}
            previews={content.previewsState.data ?? EMPTY_PREVIEWS}
          />
        )}

        {/* Featured Tools & Models Snap Carousel */}
        <MemoModels
          isLoading={content.modelsState.isPending}
          isError={content.modelsState.isError}
          onRetry={refetchModels}
          models={content.featuredModels}
          lockedModelNames={content.lockedModelNames}
        />

        {/* Recent Activity — shown only when tasks exist or are loading/errored. */}
        {(content.tasks.length > 0 ||
          content.tasksState.isPending ||
          content.tasksState.isError) && (
          <MemoActivity
            isLoading={content.tasksState.isPending}
            isError={content.tasksState.isError}
            onRetry={refetchTasks}
            tasks={content.tasks}
          />
        )}
      </div>
    </div>
  );
};
