import { Link as RouterLink } from "react-router";
import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleXIcon,
  ImageIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Card } from "@perpix/ui/components/card";
import { Skeleton, SkeletonText } from "@perpix/ui/components/skeleton";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import type { SchemaAiTaskResponse } from "@/shared/api";
import { ErrorState } from "@/shared/components/error-state";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { dayjs } from "@/shared/lib/dayjs";
import { cn } from "@/shared/lib/utils";
import { DashboardSectionHeader } from "./dashboard-parts";

interface DashboardActivityProps {
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  tasks: SchemaAiTaskResponse[];
}

const statusStyles = {
  FAILED: { Icon: CircleXIcon, className: "text-destructive" },
  IN_PROGRESS: {
    Icon: CircleDashedIcon,
    className: "animate-spin text-primary",
  },
  PENDING: { Icon: CircleDashedIcon, className: "text-warning" },
  SUCCESS: { Icon: CircleCheckIcon, className: "text-success" },
};

const getStatusTranslationKey = (status: keyof typeof statusStyles) => {
  if (status === "SUCCESS") return "completed";
  if (status === "FAILED") return "failed";
  return "inProgress";
};

export function DashboardActivity({
  isLoading,
  isError = false,
  onRetry,
  tasks,
}: DashboardActivityProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  if (isLoading) {
    return (
      <Card variant="glass" padding="default" className="gap-3">
        <Skeleton className="h-6 w-32 rounded-control" />
        <SkeletonText lines={3} />
      </Card>
    );
  }

  return (
    <Card
      variant="glass"
      padding="default"
      render={<section aria-labelledby="activity-heading" />}
      data-dashboard-panel
      className="gap-3"
    >
      <DashboardSectionHeader
        eyebrow={t("pages.root.dashboard.activity.eyebrow")}
        title={t("pages.root.dashboard.activity.title")}
        titleId="activity-heading"
        tone="blue"
      />
      {isError && tasks.length === 0 ? (
        <ErrorState
          layout="inline"
          description={t("pages.root.dashboard.partialError")}
          onRetry={onRetry}
        />
      ) : tasks.length ? (
        <div className="grid gap-1.5">
          {tasks.map((task) => {
            const lastMessage = task.messages[task.messages.length - 1];
            const status: keyof typeof statusStyles =
              lastMessage?.task_status ?? "PENDING";
            const { Icon, className } = statusStyles[status];
            const isVideo = task.task_type === "VIDEO";
            const MediaIcon = isVideo ? VideoIcon : ImageIcon;
            const path = `${isVideo ? APP_ROUTES_KEY.generation.video.path : APP_ROUTES_KEY.generation.image.path}/${task.uuid}`;
            return (
              <Card
                key={task.uuid}
                variant="outline"
                padding="sm"
                interactive
                render={<RouterLink to={path} viewTransition />}
                className="flex-row items-center gap-3 bg-foreground/5"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-muted">
                  <MediaIcon
                    className="size-4 text-foreground/80"
                    aria-hidden
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <Typography variant="subhead" weight="medium" truncate>
                    {isVideo
                      ? t("pages.root.dashboard.activity.video")
                      : t("pages.root.dashboard.activity.image")}
                  </Typography>
                  <Typography variant="caption" tone="muted" truncate>
                    {dayjs(task.created_at)
                      .calendar("jalali")
                      .locale("fa")
                      .format("YYYY/MM/DD · HH:mm")}
                  </Typography>
                </span>
                <Badge
                  variant={
                    status === "FAILED"
                      ? "destructive"
                      : status === "SUCCESS"
                        ? "success"
                        : "subtle"
                  }
                  size="sm"
                  className="shrink-0 gap-1"
                >
                  <Icon className={cn("size-3.5", className)} aria-hidden />
                  <span>
                    {t(`common.taskStatus.${getStatusTranslationKey(status)}`)}
                  </span>
                </Badge>
              </Card>
            );
          })}
        </div>
      ) : (
        <Typography
          variant="subhead"
          tone="muted"
          align="center"
          className="py-4"
        >
          {t("pages.root.dashboard.activity.empty")}
        </Typography>
      )}
    </Card>
  );
}
