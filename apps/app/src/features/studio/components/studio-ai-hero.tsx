import {
  AudioWaveformIcon,
  CaptionsIcon,
  SparklesIcon,
  WandSparklesIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import {
  SubscriptionNudge,
  studioBenefits,
  useActiveSubscription,
} from "@/features/pricing";
import { useAppTranslate } from "@/shared/hooks";

interface StudioAiHeroProps {
  onCreate: () => void;
}

const CAPABILITIES = [
  {
    key: "captions",
    Icon: CaptionsIcon,
  },
  {
    key: "denoise",
    Icon: AudioWaveformIcon,
  },
  {
    key: "styles",
    Icon: WandSparklesIcon,
  },
] as const;

/** Apple-inspired flagship empty state spotlighting PerPix AI Studio capabilities. */
export function StudioAiHero({ onCreate }: StudioAiHeroProps) {
  const { t } = useAppTranslate();

  return (
    <div className="mx-auto flex min-h-0 max-w-3xl flex-col items-center justify-center py-2 sm:min-h-80 sm:py-4">
      <Card
        variant="glass"
        padding="default"
        className="w-full items-center gap-block text-center sm:gap-section sm:p-inset-lg"
      >
        <div className="flex flex-col items-center gap-block">
          <Badge variant="brand" size="default" className="gap-1.5">
            <SparklesIcon className="size-4" aria-hidden />
            {t("features.studio.list.aiBadge")}
          </Badge>
          <div className="flex flex-col items-center gap-group">
            <Typography
              variant="title-2"
              weight="semibold"
              align="center"
              className="text-balance"
            >
              {t("features.studio.list.heroTitle")}
            </Typography>
            <Typography
              variant="subhead"
              tone="muted"
              align="center"
              className="max-w-lg text-balance"
            >
              {t("features.studio.list.empty")}
            </Typography>
          </div>
          <Button variant="brand" shape="pill" size="lg" onClick={onCreate}>
            <SparklesIcon aria-hidden />
            {t("features.studio.list.emptyCta")}
          </Button>
        </div>

        <ul className="grid w-full list-none grid-cols-1 gap-block p-0 text-start sm:grid-cols-3">
          {CAPABILITIES.map(({ key, Icon }) => (
            <li
              key={key}
              className="flex flex-col gap-1 rounded-card glass-flat p-3 sm:gap-group sm:p-inset"
            >
              <div className="flex size-8 items-center justify-center rounded-control bg-primary/10 text-primary">
                <Icon className="size-4" aria-hidden />
              </div>
              <Typography variant="subhead" weight="semibold">
                {t(`features.studio.list.capabilities.${key}.title`)}
              </Typography>
              <Typography variant="footnote" tone="muted">
                {t(`features.studio.list.capabilities.${key}.description`)}
              </Typography>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/** Compact AI Studio banner shown above existing projects to keep the AI identity front and center. */
export function StudioAiSpotlight() {
  const { t } = useAppTranslate();
  const plan = useActiveSubscription(true, "caption").data?.plan;
  const limits = plan
    ? studioBenefits(plan as unknown as Parameters<typeof studioBenefits>[0])
        ?.subtitleLimits
    : null;
  const daily = limits?.find(({ key }) => key === "dailyCount")?.value;
  const nudge = daily
    ? t("features.studio.list.nudge", { count: daily.toLocaleString("fa-IR") })
    : null;

  return (
    <Card
      variant="subtle"
      padding="default"
      className="mb-block flex-row items-center gap-block border border-border/50"
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-card bg-primary/10 text-primary">
        <SparklesIcon className="size-5" aria-hidden />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <Typography variant="subhead" weight="semibold" truncate>
            {t("features.studio.list.spotlightTitle")}
          </Typography>
          <Badge variant="brand" size="sm">
            {t("features.studio.list.aiBadge")}
          </Badge>
        </div>
        <Typography variant="footnote" tone="muted" className="line-clamp-2">
          {t("features.studio.list.spotlightSubtitle")}
        </Typography>
        <SubscriptionNudge
          kind="caption"
          message={nudge}
          className="mt-1 justify-start"
        />
      </div>
    </Card>
  );
}
