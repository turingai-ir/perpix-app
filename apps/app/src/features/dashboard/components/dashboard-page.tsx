import { isStoreBuild } from "@/shared/lib/app-store";
import { memo, useCallback, useMemo, type FC } from "react";
import { Link as RouterLink } from "react-router";
import { ArrowUpLeftIcon, TerminalIcon } from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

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
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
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

        {isStoreBuild() ? null : (
          <Card
            variant="flat"
            padding="sm"
            interactive
            render={
              <RouterLink to={APP_ROUTES_KEY.developers.path} viewTransition />
            }
            className="flex-row items-center gap-3 sm:p-inset"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-primary/12 text-primary">
              <TerminalIcon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <Typography variant="subhead" weight="semibold" truncate>
                {t("pages.root.dashboard.apiPromo.title")}
              </Typography>
              <Typography variant="caption" tone="muted" truncate>
                {t("pages.root.dashboard.apiPromo.description")}
              </Typography>
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <Badge variant="outline" size="sm">
                <bdi dir="ltr">Claude Code</bdi>
              </Badge>
              <Badge variant="outline" size="sm">
                <bdi dir="ltr">Cursor</bdi>
              </Badge>
            </span>
            <ArrowUpLeftIcon
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </Card>
        )}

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
