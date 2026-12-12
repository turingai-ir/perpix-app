import type { FC } from "react";
import { Link as RouterLink } from "react-router";
import { CoinsIcon } from "@animateicons/react/lucide";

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
import { DashboardResume } from "./dashboard-resume";
import { DashboardTransactions } from "./dashboard-transactions";

type DayPart = "morning" | "afternoon" | "evening" | "night";

const getDayPart = (hour: number): DayPart => {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
};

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
  const dayPart = getDayPart(new Date().getHours());

  return (
    <div
      ref={pageRef}
      className="relative isolate min-h-full w-full overflow-clip text-foreground"
      data-dashboard-page
    >
      <FluidBackdrop className="pointer-events-none fixed inset-0 z-0 h-dvh" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-block px-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-6 sm:gap-section sm:px-5 sm:py-6">
        {/* Greeting: large title + one line of context, token balance on the side */}
        <header className="flex items-end justify-between gap-3 pt-2">
          <div className="min-w-0">
            <Typography variant="title-1" render={<h1 />} truncate>
              {t(`pages.root.dashboard.welcome.greeting.${dayPart}`, {
                name: displayName,
              })}
            </Typography>
            <Typography variant="subhead" tone="muted" truncate>
              {isWorking
                ? t("pages.root.dashboard.welcome.working")
                : t("pages.root.dashboard.welcome.prompt")}
            </Typography>
          </div>
          <Button
            variant="glass"
            size="sm"
            shape="pill"
            nativeButton={false}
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
