import type { FC } from "react";
import { useNavigate } from "react-router";
import {
  CircleCheckIcon,
  ImageIcon,
  SparklesIcon,
  VideoIcon,
  WandSparklesIcon,
  XIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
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
  onDismiss,
}) => {
  const navigate = useNavigate();

  const stations = [
    {
      id: "studio" as const,
      title: "استودیو",
      path: APP_ROUTES_KEY.studio.path,
      done: hasStudioVisited,
      Icon: WandSparklesIcon,
    },
    {
      id: "image" as const,
      title: "تصویر",
      path: APP_ROUTES_KEY.generation.image.path,
      done: hasImageTask,
      Icon: ImageIcon,
    },
    {
      id: "video" as const,
      title: "ویدیو",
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
  } =
    stations.find((s) => !s.done) ?? stations[0]!;

  return (
    <section
      aria-label="مسیر شروع پرپیکس"
      className="glass-flat flex flex-col gap-3 rounded-card border border-primary/20 bg-primary/5 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3"
    >
      <div className="flex min-w-0 items-center justify-between gap-2 sm:justify-start">
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-135 from-primary to-info text-primary-foreground"
          >
            <SparklesIcon className="size-4" />
          </span>
          <div className="flex min-w-0 items-center gap-2">
            <Typography variant="footnote" weight="bold" render={<h2 />}>
              شروع سریع
            </Typography>
            <Badge variant="tinted" size="sm" className="tabular-nums">
              {completedCount}/{stations.length}
            </Badge>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="بستن راهنما"
          className="sm:hidden"
          onClick={onDismiss}
        >
          <XIcon className="size-4" aria-hidden />
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {stations.map(({ id, title, path, done, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => void navigate(path, { viewTransition: true })}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-caption font-medium transition-colors",
              done
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-foreground/10 bg-background/60 text-muted-foreground hover:text-foreground",
            )}
          >
            {done ? (
              <CircleCheckIcon className="size-3.5 text-primary" aria-hidden />
            ) : (
              <Icon className="size-3.5" aria-hidden />
            )}
            <span>{title}</span>
          </button>
        ))}

        <Button
          variant="brand"
          size="sm"
          shape="pill"
          onClick={() =>
            void navigate(nextStation.path, { viewTransition: true })
          }
          className="ms-auto sm:ms-1"
        >
          شروع {nextStation.title}
        </Button>

        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="بستن راهنما"
          className="hidden sm:inline-flex"
          onClick={onDismiss}
        >
          <XIcon className="size-4" aria-hidden />
        </Button>
      </div>
    </section>
  );
};
