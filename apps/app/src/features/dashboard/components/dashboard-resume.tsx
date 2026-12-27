import { useMemo } from "react";
import { Link as RouterLink } from "react-router";
import {
  ArrowUpLeftIcon,
  ImageIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Card } from "@perpix/ui/components/card";
import { IconWell } from "@perpix/ui/components/icon-well";
import { Typography } from "@perpix/ui/components/typography";
import { progressOrbScene } from "@/shared/fx/scenes/progress-orb";
import { useFxScene } from "@/shared/fx/use-fx-scene";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import type { SchemaAiTaskResponse } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { AREA_HUES } from "@/shared/lib/area-hues";

interface DashboardResumeProps {
  task?: SchemaAiTaskResponse;
}

export function DashboardResume({ task }: DashboardResumeProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const orb = useMemo(
    () =>
      progressOrbScene(() =>
        document.querySelector<HTMLElement>("[data-resume-orb]"),
      ),
    [],
  );
  const lastStatus = task?.messages[task.messages.length - 1]?.task_status;
  useFxScene(orb, lastStatus === "PENDING" || lastStatus === "IN_PROGRESS");
  if (!task) return null;
  const isVideo = task.task_type === "VIDEO";
  const MediaIcon = isVideo ? VideoIcon : ImageIcon;
  const path = `${
    isVideo
      ? APP_ROUTES_KEY.generation.video.path
      : APP_ROUTES_KEY.generation.image.path
  }/${task.uuid}`;
  const status =
    task.messages[task.messages.length - 1]?.task_status ?? "PENDING";
  const isActive = status === "PENDING" || status === "IN_PROGRESS";

  return (
    <Card
      variant="flat"
      padding="sm"
      interactive
      render={<RouterLink to={path} viewTransition />}
      className="flex-row items-center gap-3 sm:p-inset"
    >
      <IconWell data-resume-orb hue={isVideo ? AREA_HUES.video : AREA_HUES.image}>
        <MediaIcon />
      </IconWell>
      <span className="min-w-0 flex-1">
        <Typography variant="caption" className="text-primary">
          {t("pages.root.dashboard.resume.eyebrow")}
        </Typography>
        <Typography variant="subhead" weight="semibold" truncate>
          {t(`pages.root.dashboard.resume.${isVideo ? "video" : "image"}`)}
        </Typography>
      </span>
      <Badge
        variant={
          status === "FAILED" ? "destructive" : isActive ? "brand" : "subtle"
        }
        size="sm"
        dot={isActive}
      >
        {t(`common.taskStatus.${resolveStatusKey(status)}`)}
      </Badge>
      <ArrowUpLeftIcon
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
    </Card>
  );
}

function resolveStatusKey(status: string) {
  if (status === "SUCCESS") return "completed";
  if (status === "FAILED") return "failed";
  return "inProgress";
}
