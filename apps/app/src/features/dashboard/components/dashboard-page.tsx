import type { FC } from "react";
import { Link as RouterLink } from "react-router";
import { CoinsIcon } from "@animateicons/react/lucide";

import { Avatar } from "@perpix/ui/components/avatar";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { FluidBackdrop } from "@perpix/ui/components/fluid-backdrop";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@perpix/ui/components/tabs";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { formatTokenAmount } from "@/shared/utils";
import { useDashboard } from "../hooks/use-dashboard";
import { DashboardAccount } from "./dashboard-account";
import { DashboardActivity } from "./dashboard-activity";
import { DashboardCreativeCommand } from "./dashboard-creative-command";
import { DashboardFiles } from "./dashboard-files";
import { DashboardModels } from "./dashboard-models";
import { DashboardPixiStage } from "./dashboard-pixi-stage";
import { DashboardResume } from "./dashboard-resume";
import { DashboardTransactions } from "./dashboard-transactions";

export const DashboardPage: FC = () => {
  const { t, pageRef, account, content } = useDashboard();

  const displayName =
    account.user?.name ||
    account.user?.phone_number ||
    t("pages.root.dashboard.welcome.defaultName");
  const lastStatus =
    content.tasks[0]?.messages[content.tasks[0].messages.length - 1]
      ?.task_status;
  const isWorking = lastStatus === "PENDING" || lastStatus === "IN_PROGRESS";
  const balance = formatTokenAmount(account.wallet?.balance_usdmicro ?? 0);
  const planName =
    account.subscription?.plan.name ||
    t("pages.root.dashboard.account.freePlan");

  return (
    <div
      ref={pageRef}
      className="relative isolate min-h-full w-full overflow-x-clip text-foreground"
      data-dashboard-page
    >
      <FluidBackdrop className="pointer-events-none absolute inset-x-0 top-0" />
      <DashboardPixiStage hostRef={pageRef} />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-block px-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-6 sm:gap-section sm:px-5 sm:py-6">
        {/* Native App Top Bar */}
        <header className="flex items-center justify-between gap-3 pt-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar name={displayName} size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Typography variant="headline" weight="semibold" truncate>
                  {displayName}
                </Typography>
                <Badge variant="subtle" size="xs">
                  {planName}
                </Badge>
              </div>
              <Typography variant="caption" tone="muted" truncate>
                {t("pages.root.dashboard.welcome.eyebrow")}
              </Typography>
            </div>
          </div>
          <Button
            variant="glass"
            size="sm"
            shape="pill"
            render={
              <RouterLink
                to={APP_ROUTES_KEY.profile.walletTransactions.path}
                viewTransition
              />
            }
            className="shrink-0 gap-1.5"
          >
            <CoinsIcon className="size-4 text-primary" aria-hidden />
            <Typography
              render={<span />}
              variant="footnote"
              weight="semibold"
              numeric
            >
              {t("pages.root.dashboard.tokenPill", { balance })}
            </Typography>
          </Button>
        </header>

        {/* Native 3-tile App Launchpad + PixiJS Live Stage */}
        <div data-dashboard-hero>
          <DashboardCreativeCommand mood={isWorking ? "working" : "idle"} />
        </div>

        {/* Active / Latest Task Resume Pill */}
        <DashboardResume task={content.tasks[0]} />

        {/* Recent Creations Snap Carousel */}
        <DashboardFiles
          files={content.files}
          isLoading={content.filesState.isPending}
          isError={content.filesState.isError}
          onRetry={() => void content.filesState.refetch()}
          previews={content.previewsState.data ?? {}}
        />

        {/* Featured Tools & Models Snap Carousel */}
        <DashboardModels
          isLoading={content.modelsState.isPending}
          isError={content.modelsState.isError}
          onRetry={() => void content.modelsState.refetch()}
          models={content.featuredModels}
        />

        {/* Native Segmented Tabs for Activity, Transactions & Account */}
        <Tabs defaultValue="activity" className="min-w-0">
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
            <DashboardActivity
              isLoading={content.tasksState.isPending}
              isError={content.tasksState.isError}
              onRetry={() => void content.tasksState.refetch()}
              tasks={content.tasks}
            />
          </TabsContent>
          <TabsContent value="transactions" className="mt-3">
            <DashboardTransactions
              isLoading={account.transactionsState.isPending}
              isError={account.transactionsState.isError}
              onRetry={() => void account.transactionsState.refetch()}
              transactions={account.transactions ?? []}
            />
          </TabsContent>
          <TabsContent value="account" className="mt-3">
            <DashboardAccount
              isLoading={
                account.walletState.isPending ||
                account.subscriptionState.isPending
              }
              subscription={account.subscription}
              user={account.user}
              wallet={account.wallet}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
