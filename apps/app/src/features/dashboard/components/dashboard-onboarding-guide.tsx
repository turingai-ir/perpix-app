import type { FC } from "react";
import { useNavigate } from "react-router";
import {
  ChevronDownIcon,
  CircleCheckIcon,
  ImageIcon,
  SparklesIcon,
  VideoIcon,
  WandSparklesIcon,
  XIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Chip } from "@perpix/ui/components/chip";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";
import type { StationId } from "../model/onboarding-content";

interface DashboardOnboardingGuideProps {
  hasImageTask: boolean;
  hasVideoTask: boolean;
  hasStudioVisited: boolean;
  minimized: boolean;
  onToggleMinimize: () => void;
  onDismiss: () => void;
}

export const DashboardOnboardingGuide: FC<DashboardOnboardingGuideProps> = ({
  hasImageTask,
  hasVideoTask,
  hasStudioVisited,
  minimized,
  onToggleMinimize,
  onDismiss,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const navigate = useNavigate();

  const stations = [
    {
      id: "studio" as const,
      title: t("pages.root.dashboard.onboarding.stations.studio"),
      path: APP_ROUTES_KEY.studio.path,
      done: hasStudioVisited,
      Icon: WandSparklesIcon,
    },
    {
      id: "image" as const,
      title: t("pages.root.dashboard.onboarding.stations.image"),
      path: APP_ROUTES_KEY.generation.image.path,
      done: hasImageTask,
      Icon: ImageIcon,
    },
    {
      id: "video" as const,
      title: t("pages.root.dashboard.onboarding.stations.video"),
      path: APP_ROUTES_KEY.generation.video.path,
      done: hasVideoTask,
      Icon: VideoIcon,
    },
  ];

  const completedCount = stations.filter((s) => s.done).length;
  const nextStation: {
    id: StationId;
    title: string;
    path: string;
  } = stations.find((s) => !s.done) ?? stations[0]!;

  return (
    <section
      aria-label={t("pages.root.dashboard.onboarding.ariaLabel")}
      className="flex flex-col gap-3 rounded-card border glass-flat border-primary/20 bg-primary/5 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3"
    >
      <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-start">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-135 from-primary to-info text-primary-foreground"
          >
            <SparklesIcon className="size-4" />
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <Typography
              variant="footnote"
              weight="bold"
              render={<h2 />}
              className="whitespace-nowrap"
            >
              {t("pages.root.dashboard.onboarding.title")}
            </Typography>
            <Badge
              variant="tinted"
              size="sm"
              className="shrink-0 whitespace-nowrap tabular-nums"
            >
              {completedCount}/{stations.length}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:hidden">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-expanded={!minimized}
            aria-label={t("pages.root.dashboard.onboarding.toggle")}
            onClick={onToggleMinimize}
          >
            <ChevronDownIcon
              className={cn(
                "size-4 transition-transform duration-200",
                minimized && "-rotate-90 rtl:rotate-90",
              )}
              aria-hidden
            />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("pages.root.dashboard.onboarding.dismiss")}
            onClick={onDismiss}
          >
            <XIcon className="size-4" aria-hidden />
          </Button>
        </div>
      </div>

      {!minimized && (
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
          {stations.map(({ id, title, path, done, Icon }) => (
            <Chip
              key={id}
              type="button"
              size="sm"
              shape="pill"
              variant={!done && id === nextStation.id ? "outline" : "flat"}
              showCheckIcon={false}
              icon={
                done ? (
                  <CircleCheckIcon
                    className="size-3 text-primary"
                    aria-hidden
                  />
                ) : (
                  <Icon className="size-3" aria-hidden />
                )
              }
              onClick={() => void navigate(path, { viewTransition: true })}
              className={cn(
                id === nextStation.id &&
                  !done &&
                  "border-primary/40 text-foreground",
              )}
            >
              {title}
            </Chip>
          ))}

          <Button
            variant="glass"
            size="sm"
            shape="pill"
            onClick={() =>
              void navigate(nextStation.path, { viewTransition: true })
            }
            className="ms-auto sm:ms-1"
          >
            {t("pages.root.dashboard.onboarding.startNext", {
              station: nextStation.title,
            })}
          </Button>

          <div className="hidden items-center gap-1 sm:flex">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-expanded={!minimized}
              aria-label={t("pages.root.dashboard.onboarding.toggle")}
              onClick={onToggleMinimize}
            >
              <ChevronDownIcon className="size-4" aria-hidden />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("pages.root.dashboard.onboarding.dismiss")}
              onClick={onDismiss}
            >
              <XIcon className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      )}

      {minimized && (
        <div className="hidden items-center gap-1 sm:flex">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-expanded={false}
            aria-label={t("pages.root.dashboard.onboarding.toggle")}
            onClick={onToggleMinimize}
          >
            <ChevronDownIcon
              className="size-4 -rotate-90 rtl:rotate-90"
              aria-hidden
            />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("pages.root.dashboard.onboarding.dismiss")}
            onClick={onDismiss}
          >
            <XIcon className="size-4" aria-hidden />
          </Button>
        </div>
      )}
    </section>
  );
};
