import { useState, type FC } from "react";
import { useNavigate } from "react-router";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CircleCheckIcon,
  CopyIcon,
  ImageIcon,
  SparklesIcon,
  VideoIcon,
  WandSparklesIcon,
  XIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { cn } from "@/shared/lib/utils";
import {
  buildPromptRoute,
  IMAGE_SPARKS,
  STUDIO_HIGHLIGHTS,
  VIDEO_SPARKS,
  type StationId,
} from "../model/onboarding-content";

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
  const navigate = useNavigate();

  const recommendedStation: StationId = !hasStudioVisited
    ? "studio"
    : !hasImageTask
      ? "image"
      : "video";

  const [selectedStation, setSelectedStation] = useState<StationId | null>(
    null,
  );
  const [imageSparkIdx, setImageSparkIdx] = useState(0);
  const [videoSparkIdx, setVideoSparkIdx] = useState(0);

  const activeStation = selectedStation ?? recommendedStation;

  const stations = [
    {
      id: "studio" as const,
      step: 1,
      title: "استودیو و زیرنویس",
      done: hasStudioVisited,
      Icon: WandSparklesIcon,
    },
    {
      id: "image" as const,
      step: 2,
      title: "ساخت تصویر",
      done: hasImageTask,
      Icon: ImageIcon,
    },
    {
      id: "video" as const,
      step: 3,
      title: "ساخت ویدیو",
      done: hasVideoTask,
      Icon: VideoIcon,
    },
  ];

  const completedCount = stations.filter((s) => s.done).length;
  const progressPercent = Math.round((completedCount / stations.length) * 100);
  const allDone = completedCount === stations.length;

  const imageSpark = IMAGE_SPARKS[imageSparkIdx % IMAGE_SPARKS.length]!;
  const videoSpark = VIDEO_SPARKS[videoSparkIdx % VIDEO_SPARKS.length]!;

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("پرامپت کپی شد");
    } catch {
      toast.error("کپی انجام نشد");
    }
  };

  if (minimized) {
    return (
      <section
        aria-label="مسیر شروع پرپیکس"
        className="glass-flat flex items-center justify-between gap-2 rounded-card border border-primary/25 bg-primary/5 px-3 py-2 sm:px-4 sm:py-2.5"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-linear-135 from-primary to-info text-primary-foreground"
          >
            <SparklesIcon className="size-4" />
          </span>
          <div className="min-w-0">
            <Typography variant="footnote" weight="semibold" truncate>
              مسیر شروع استودیو
            </Typography>
            <span className="block text-caption text-muted-foreground tabular-nums">
              {completedCount} از {stations.length} ایستگاه ({progressPercent}%)
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="tinted" size="sm" onClick={onToggleMinimize}>
            <ChevronDownIcon className="size-4" aria-hidden />
            ادامه
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="بستن راهنما"
            onClick={onDismiss}
          >
            <XIcon className="size-4" aria-hidden />
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="مسیر راهنمای پرپیکس"
      className="glass-flat relative overflow-hidden rounded-card border border-primary/25 bg-primary/5 p-3 sm:p-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-linear-135 from-primary to-info text-primary-foreground shadow-sm sm:size-11"
          >
            <SparklesIcon className="size-4 sm:size-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Typography variant="subhead" weight="bold" render={<h2 />} truncate>
                {allDone
                  ? "مسیر شروع کامل شد! ✦"
                  : "مسیر سریع یادگیری پرپیکس"}
              </Typography>
              <Badge variant="tinted" size="sm" className="shrink-0 tabular-nums">
                {completedCount}/{stations.length}
              </Badge>
            </div>
            <Typography variant="caption" tone="muted" truncate>
              {allDone
                ? "الان با همه بخش‌های اصلی آشنایی؛ هر بخش رو خواستی دوباره تست کن"
                : "قدم‌به‌قدم جلو برو تا در ۳ دقیقه با تمام امکانات کار کنی"}
            </Typography>
          </div>
        </div>

        <div className="flex shrink-0 items-center">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="کوچک کردن راهنما"
            onClick={onToggleMinimize}
          >
            <ChevronUpIcon className="size-4" aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="بستن همیشگی راهنما"
            onClick={onDismiss}
          >
            <XIcon className="size-4" aria-hidden />
          </Button>
        </div>
      </div>

      {/* Progress bar */}
      <div
        aria-hidden="true"
        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-foreground/10"
      >
        <div
          className="h-full rounded-full bg-linear-90 from-primary to-info transition-[width] duration-300"
          style={{ width: `${Math.max(progressPercent, 10)}%` }}
        />
      </div>

      {/* 3-Station Smooth Stepper */}
      <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
        {stations.map(({ id, step, title, done, Icon }) => {
          const isActive = activeStation === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedStation(id)}
              className={cn(
                "flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-control border px-2 py-2 text-center transition-colors sm:flex-row sm:justify-start sm:gap-2 sm:px-3 sm:text-start",
                isActive
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-foreground/10 bg-card/60 text-muted-foreground hover:text-foreground",
              )}
            >
              {done ? (
                <CircleCheckIcon
                  className="size-4 shrink-0 text-success"
                  aria-hidden
                />
              ) : (
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground",
                  )}
                  aria-hidden
                />
              )}
              <span className="line-clamp-1 text-caption font-semibold sm:text-footnote">
                {step}. {title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Station 1: Image */}
      {activeStation === "image" && (
        <div className="mt-3 space-y-2.5 rounded-control border border-foreground/10 bg-card/80 p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <Typography variant="footnote" weight="bold" truncate>
                قدم دوم: {imageSpark.title}
              </Typography>
              <p className="text-caption text-muted-foreground">
                {imageSpark.tip}
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setImageSparkIdx((i) => i + 1)}
              className="shrink-0"
            >
              ایده دیگه 🎲
            </Button>
          </div>

          <p className="rounded-control border border-foreground/8 bg-background/50 p-2.5 text-caption leading-relaxed text-foreground/90">
            {imageSpark.prompt}
          </p>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => void copyText(imageSpark.prompt)}
              className="w-full sm:w-auto"
            >
              <CopyIcon className="size-3.5" aria-hidden />
              کپی پرامپت
            </Button>
            <Button
              size="sm"
              variant="brand"
              onClick={() =>
                void navigate(
                  buildPromptRoute(
                    APP_ROUTES_KEY.generation.image.path,
                    imageSpark.prompt,
                  ),
                  { viewTransition: true },
                )
              }
              className="w-full sm:w-auto"
            >
              ساخت این تصویر در ابزار
            </Button>
          </div>
        </div>
      )}

      {/* Station 2: Video */}
      {activeStation === "video" && (
        <div className="mt-3 space-y-2.5 rounded-control border border-foreground/10 bg-card/80 p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <Typography variant="footnote" weight="bold" truncate>
                قدم سوم: {videoSpark.title}
              </Typography>
              <p className="text-caption text-muted-foreground">
                {videoSpark.tip}
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setVideoSparkIdx((i) => i + 1)}
              className="shrink-0"
            >
              ایده دیگه 🎲
            </Button>
          </div>

          <p className="rounded-control border border-foreground/8 bg-background/50 p-2.5 text-caption leading-relaxed text-foreground/90">
            {videoSpark.prompt}
          </p>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => void copyText(videoSpark.prompt)}
              className="w-full sm:w-auto"
            >
              <CopyIcon className="size-3.5" aria-hidden />
              کپی پرامپت
            </Button>
            <Button
              size="sm"
              variant="brand"
              onClick={() =>
                void navigate(
                  buildPromptRoute(
                    APP_ROUTES_KEY.generation.video.path,
                    videoSpark.prompt,
                  ),
                  { viewTransition: true },
                )
              }
              className="w-full sm:w-auto"
            >
              ساخت این ویدیو در ابزار
            </Button>
          </div>
        </div>
      )}

      {/* Station 3: Studio & Auto-Captions Spotlight */}
      {activeStation === "studio" && (
        <div className="mt-3 space-y-3 rounded-control border border-foreground/10 bg-card/80 p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <Badge variant="tinted" size="sm">
                ویژه ریلز و تولید محتوا
              </Badge>
              <Typography variant="footnote" weight="bold">
                قدم اول: ویدیوت رو توی استودیو با زیرنویس خودکار حرفه‌ای کن
              </Typography>
            </div>

            {/* Mini visual caption preview */}
            <div
              aria-hidden="true"
              className="flex shrink-0 items-center justify-center rounded-control border border-primary/30 bg-background/80 px-3 py-2 text-center shadow-sm"
            >
              <span className="text-caption font-extrabold tracking-tight">
                یه ویدیو بساز،{" "}
                <span className="rounded bg-primary px-1.5 py-0.5 text-primary-foreground">
                  زیرنویس خودکار
                </span>{" "}
                بگیر!
              </span>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {STUDIO_HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="rounded-control border border-foreground/8 bg-background/50 p-2.5"
              >
                <div className="text-caption font-bold text-foreground">
                  {item.title}
                </div>
                <p className="mt-0.5 text-caption text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <Button
              size="sm"
              variant="brand"
              onClick={() =>
                void navigate(APP_ROUTES_KEY.studio.path, {
                  viewTransition: true,
                })
              }
              className="w-full sm:w-auto"
            >
              <WandSparklesIcon className="size-3.5" aria-hidden />
              ورود به استودیو و تست زیرنویس
            </Button>
          </div>
        </div>
      )}
    </section>
  );
};
