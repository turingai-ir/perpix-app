import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { Link as RouterLink } from "react-router";
import {
  ArrowUpLeftIcon,
  AudioLinesIcon,
  ImageIcon,
  LockIcon,
  TypeIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Card } from "@perpix/ui/components/card";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { usePricingFeature } from "@/features/pricing";
import type { SchemaAiRegistryModelSummary } from "@/shared/api";
import { ErrorState } from "@/shared/components/error-state";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount } from "@/shared/utils";
import { DashboardSectionHeader } from "./dashboard-parts";

interface DashboardModelsProps {
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  models: SchemaAiRegistryModelSummary[];
  lockedModelNames?: ReadonlySet<string>;
}

const outputIcon = {
  AUDIO: AudioLinesIcon,
  IMAGE: ImageIcon,
  TEXT: TypeIcon,
  VIDEO: VideoIcon,
};

export function DashboardModels({
  isLoading,
  isError = false,
  onRetry,
  models,
  lockedModelNames,
}: DashboardModelsProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openPricingFeature } = usePricingFeature();

  if (isLoading) {
    return (
      <section aria-label={t("pages.root.dashboard.models.title")}>
        <Skeleton className="mb-3 h-7 w-44 rounded-control" />
        <div className="-mx-3 flex gap-3 overflow-x-auto px-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0">
          <Skeleton className="h-16 w-56 shrink-0 rounded-card sm:w-full" />
          <Skeleton className="h-16 w-56 shrink-0 rounded-card sm:w-full" />
          <Skeleton className="h-16 w-56 shrink-0 rounded-card sm:w-full" />
          <Skeleton className="h-16 w-56 shrink-0 rounded-card sm:w-full" />
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="models-heading" className="min-w-0">
      <DashboardSectionHeader
        eyebrow={t("pages.root.dashboard.models.eyebrow")}
        title={t("pages.root.dashboard.models.title")}
        titleId="models-heading"
      />
      {isError && models.length === 0 ? (
        <ErrorState
          layout="inline"
          description={t("pages.root.dashboard.partialError")}
          onRetry={onRetry}
        />
      ) : models.length ? (
        <ScrollArea
          orientation="horizontal"
          className="-mx-3 sm:mx-0"
          viewportClassName="px-3 pb-3 sm:px-0 sm:pb-0"
        >
          <div className="flex snap-x snap-mandatory gap-3 sm:grid sm:grid-cols-2">
            {models.map((model) => {
              const output = model.supported_outputs[0] ?? "IMAGE";
              const OutputIcon = outputIcon[output];
              const path =
                output === "VIDEO"
                  ? APP_ROUTES_KEY.generation.video.path
                  : APP_ROUTES_KEY.generation.image.path;
              const minimumCost = formatTokenAmount(model.min_cost ?? 0);
              const isLocked = Boolean(lockedModelNames?.has(model.name));
              return (
                <Card
                  key={model.uuid}
                  variant="flat"
                  padding="sm"
                  interactive
                  render={
                    isLocked ? (
                      <button
                        type="button"
                        onClick={() => openPricingFeature()}
                      />
                    ) : (
                      <RouterLink to={path} viewTransition />
                    )
                  }
                  className="w-56 shrink-0 snap-start flex-row items-center gap-3 text-start sm:w-full"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-control bg-muted">
                    {model.icon_url ? (
                      <img
                        src={model.icon_url}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                      />
                    ) : (
                      <OutputIcon
                        className="size-5 text-primary"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <Typography variant="subhead" weight="semibold" truncate>
                      {model.display_name || model.name}
                    </Typography>
                    <Typography
                      variant="footnote"
                      tone="muted"
                      truncate
                      numeric
                    >
                      {t("pages.root.dashboard.models.fromPrice", {
                        price: minimumCost,
                      })}
                    </Typography>
                  </span>
                  {isLocked ? (
                    <Badge variant="tinted" size="sm" className="shrink-0 gap-1">
                      <LockIcon className="size-3" aria-hidden />
                      پرو
                    </Badge>
                  ) : (
                    <ArrowUpLeftIcon
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      ) : (
        <Card
          variant="flat"
          padding="default"
          className="items-center text-center"
        >
          <Typography variant="subhead" tone="muted">
            {t("pages.root.dashboard.models.empty")}
          </Typography>
        </Card>
      )}
    </section>
  );
}
