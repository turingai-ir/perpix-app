import { useCallback, useState, type FC } from "react";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@perpix/ui/components/tabs";
import { useDashboard } from "../hooks/use-dashboard";
import { useDashboardOnboarding } from "../hooks/use-dashboard-onboarding";
import { DashboardAccount } from "./dashboard-account";
import { DashboardActivity } from "./dashboard-activity";
import { DashboardCreativeCommand } from "./dashboard-creative-command";
import { DashboardFiles } from "./dashboard-files";
import { DashboardHeroHeader } from "./dashboard-hero-header";
import { DashboardModels } from "./dashboard-models";
import { DashboardOnboardingGuide } from "./dashboard-onboarding-guide";
import { DashboardResume } from "./dashboard-resume";
import { DashboardTransactions } from "./dashboard-transactions";

const EMPTY_PREVIEWS: Record<string, { preview_url?: string; download_url?: string }> = {};
const EMPTY_TRANSACTIONS: never[] = [];

export const DashboardPage: FC = () => {
  const { t, pageRef, isOnline, account, content } = useDashboard();
  const {
    shouldShow: showOnboarding,
    minimized: onboardingMinimized,
    toggleMinimized,
    dismissOnboarding,
  } = useDashboardOnboarding(account.user);
  const [activeTab, setActiveTab] = useState("activity");
  const { filesState, modelsState, tasksState } = content;
  const { transactionsState } = account;

  const refetchFiles = useCallback(() => void filesState.refetch(), [filesState]);
  const refetchModels = useCallback(() => void modelsState.refetch(), [modelsState]);
  const refetchTasks = useCallback(() => void tasksState.refetch(), [tasksState]);
  const refetchTransactions = useCallback(
    () => void transactionsState.refetch(),
    [transactionsState],
  );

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
  const hasStudioVisited = (() => {
    try {
      return window.localStorage.getItem("perpix:studio-visited") === "1";
    } catch {
      return false;
    }
  })();

  return (
    <div
      ref={pageRef}
      className="relative isolate min-h-full w-full overflow-clip text-foreground"
      data-dashboard-page
    >
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-8 sm:gap-5 sm:px-5 sm:py-6">
        <DashboardHeroHeader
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

        {/* Avoid stacking two 3-button launchpads when the onboarding guide is expanded. */}
        {(!showOnboarding || onboardingMinimized) && (
          <div data-dashboard-hero>
            <DashboardCreativeCommand mood={isWorking ? "working" : "idle"} />
          </div>
        )}

        {/* Active / Latest Task Resume Pill */}
        <DashboardResume task={content.tasks[0]} />

        {/* Hide the empty "Recent Creations" box while the new-user guide is active. */}
        {(!showOnboarding ||
          content.files.length > 0 ||
          content.filesState.isPending ||
          content.filesState.isError) && (
          <DashboardFiles
            files={content.files}
            isLoading={content.filesState.isPending}
            isError={content.filesState.isError}
            onRetry={refetchFiles}
            previews={content.previewsState.data ?? EMPTY_PREVIEWS}
          />
        )}

        {/* Featured Tools & Models Snap Carousel */}
        <DashboardModels
          isLoading={content.modelsState.isPending}
          isError={content.modelsState.isError}
          onRetry={refetchModels}
          models={content.featuredModels}
          lockedModelNames={content.lockedModelNames}
        />

        {/* Native Segmented Tabs for Activity, Transactions & Account */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="min-w-0">
          <TabsList variant="glass" className="w-full">
            <TabsTrigger
              value="activity"
              className="min-w-0 flex-1 px-2 sm:px-4"
            >
              {t("pages.root.dashboard.activity.title")}
            </TabsTrigger>
            <TabsTrigger
              value="transactions"
              className="min-w-0 flex-1 px-2 sm:px-4"
            >
              {t("pages.root.dashboard.transactions.title")}
            </TabsTrigger>
            <TabsTrigger
              value="account"
              className="min-w-0 flex-1 px-2 sm:px-4"
            >
              {t("pages.root.dashboard.account.title")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="activity" className="mt-3">
            {activeTab === "activity" && (
              <DashboardActivity
                isLoading={content.tasksState.isPending}
                isError={content.tasksState.isError}
                onRetry={refetchTasks}
                tasks={content.tasks}
              />
            )}
          </TabsContent>
          <TabsContent value="transactions" className="mt-3">
            {activeTab === "transactions" && (
              <DashboardTransactions
                isLoading={account.transactionsState.isPending}
                isError={account.transactionsState.isError}
                onRetry={refetchTransactions}
                transactions={account.transactions ?? EMPTY_TRANSACTIONS}
              />
            )}
          </TabsContent>
          <TabsContent value="account" className="mt-3">
            {activeTab === "account" && (
              <DashboardAccount
                isLoading={
                  account.walletState.isPending ||
                  account.subscriptionState.isPending
                }
                captionSubscription={account.captionSubscription}
                subscription={account.subscription}
                user={account.user}
                wallet={account.wallet}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
